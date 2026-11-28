import { ref } from 'vue'
import { useAuthStore } from '../../auth/store/auth'
import { defaultRoles } from '../data/permissions'

const clone = (v) => JSON.parse(JSON.stringify(v))
const roles = ref(clone(defaultRoles))

export function usePermission() {
  const auth = useAuthStore()

  function can(menu, action = 'view') {
    const key = auth.user?.role
    if (key === 'SUPER_ADMIN') return true
    const role = roles.value.find((r) => r.role === key)
    if (!role?.webAdmin) return false
    const m = role.menus.find((x) => x.name === menu)
    return !!(m?.enabled && m.access[action])
  }

  const canAny = (menus, action = 'view') => [].concat(menus).some((n) => can(n, action))

  // System roles can only be edited by Super Admin; Super Admin itself is locked
  function canEditRole(roleKey) {
    if (roleKey === 'SUPER_ADMIN') return false
    if (!can('settings', 'edit')) return false
    const role = roles.value.find((r) => r.role === roleKey)
    return !role?.isSystem || auth.user?.role === 'SUPER_ADMIN'
  }

  function saveRole(next) {
    roles.value = roles.value.map((r) => (r.role === next.role ? clone(next) : r))
  }

  return { roles, can, canAny, canEditRole, saveRole }
}
