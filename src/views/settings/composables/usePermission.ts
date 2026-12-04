import { computed, ref } from 'vue'
import { useAuthStore } from '../../auth/store/auth'
import { syncRoleGroups } from '../../auth/data/roles'
import { defaultRoles, emptyMenus } from '../data/permissions'

const clone = (v) => JSON.parse(JSON.stringify(v))
const roles = ref(clone(defaultRoles))
syncRoleGroups(roles.value)

// Simpan daftar role baru dan sinkronkan kelompok role (admin / peserta) serta role default
const commit = (next) => {
  roles.value = next
  syncRoleGroups(next)
}

export function usePermission() {
  const auth = useAuthStore()
  const isSuperAdmin = () => auth.user?.role === 'SUPER_ADMIN'

  function can(menu, action = 'view') {
    const key = auth.user?.role
    if (key === 'SUPER_ADMIN') return true
    const role = roles.value.find((r) => r.role === key)
    if (!role?.webAdmin) return false
    const m = role.menus.find((x) => x.name === menu)
    return !!(m?.enabled && m.access[action])
  }

  const canAny = (menus, action = 'view') => [].concat(menus).some((n) => can(n, action))

  const defaultRole = computed(() => roles.value.find((r) => r.isDefault) ?? null)

  // Permission yang diberikan tidak boleh melebihi milik sendiri (kecuali Super Admin)
  const withinMyAccess = (menus) =>
    menus.every((m) => !m.enabled || Object.entries(m.access).every(([action, on]) => !on || can(m.name, action)))

  // Role yang boleh dijadikan sumber salinan permission
  const canCopyRole = (r) => isSuperAdmin() || (r.role !== 'SUPER_ADMIN' && withinMyAccess(r.menus))

  // System roles can only be edited by Super Admin; Super Admin itself is locked
  function canEditRole(roleKey) {
    if (roleKey === 'SUPER_ADMIN') return false
    if (!can('settings', 'edit')) return false
    const role = roles.value.find((r) => r.role === roleKey)
    return !role?.isSystem || auth.user?.role === 'SUPER_ADMIN'
  }

  function assertDefaultAllowed(r) {
    if (!r.isDefault) return
    if (r.role === 'SUPER_ADMIN') throw new Error('Super Admin tidak bisa dijadikan role default')
    if (r.webAdmin) {
      throw new Error('Role default tidak boleh punya akses Web Admin, karena semua pendaftar baru otomatis mendapat role ini')
    }
  }

  // Hanya satu role default: yang lain dilepas
  const withSingleDefault = (list, code) => list.map((r) => (r.role === code ? r : { ...r, isDefault: false }))

  function saveRole(next) {
    const current = roles.value.find((r) => r.role === next.role)
    if (!current) throw new Error('Role tidak ditemukan')
    if (!canEditRole(next.role)) throw new Error('Kamu tidak punya izin mengubah role ini')

    const sa = isSuperAdmin()
    const draft = clone(next)
    // Is System dan Is Default hanya bisa diubah Super Admin; role default tidak bisa dimatikan langsung
    draft.isSystem = sa ? !!draft.isSystem : current.isSystem
    draft.isDefault = current.isDefault ? true : sa ? !!draft.isDefault : false
    assertDefaultAllowed(draft)
    if (!sa && !withinMyAccess(draft.menus)) throw new Error('Kamu tidak bisa memberi permission yang tidak kamu miliki')

    const list = roles.value.map((r) => (r.role === draft.role ? draft : r))
    commit(draft.isDefault ? withSingleDefault(list, draft.role) : list)
    return draft
  }

  // Tambah role baru. isSystem dan isDefault hanya berlaku kalau yang menambah Super Admin.
  // copyFrom = kode role yang permission-nya disalin (kosong = mulai tanpa akses)
  function addRole({ label, role, description = '', webAdmin = true, isSystem = false, isDefault = false, copyFrom = '' }) {
    if (!can('settings', 'edit')) throw new Error('Kamu tidak punya izin menambah role')

    const code = String(role ?? '').trim().toUpperCase()
    if (!code) throw new Error('Nama role tidak valid')
    if (roles.value.some((r) => r.role === code)) throw new Error('Kode role sudah dipakai')

    const sa = isSuperAdmin()
    const source = roles.value.find((r) => r.role === copyFrom)
    if (source && !canCopyRole(source)) {
      throw new Error('Kamu hanya bisa menyalin role yang permission-nya tidak melebihi milikmu')
    }

    const next = {
      role: code,
      label: String(label).trim(),
      description: String(description).trim(),
      webAdmin,
      isSystem: sa && isSystem,
      isDefault: sa && isDefault,
      menus: clone(source?.menus ?? emptyMenus()),
    }
    assertDefaultAllowed(next)

    const list = [...roles.value, next]
    commit(next.isDefault ? withSingleDefault(list, next.role) : list)
    return next
  }

  return { roles, defaultRole, can, canAny, canCopyRole, canEditRole, saveRole, addRole }
}
