<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Plus, Search, Pencil, Trash2 } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import BaseCard from '../../../shared/components/ui/BaseCard.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import DataTable from '../../../shared/components/ui/DataTable.vue'
import StatusBadge from '../../../shared/components/ui/StatusBadge.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import { usePagination } from '../../../shared/composables/usePagination'
import PendingRegistrations from '../components/PendingRegistrations.vue'
import SoftDeleteNotice from '../../../shared/components/ui/SoftDeleteNotice.vue'
import { usePermission } from '../../settings/composables/usePermission'
import { userService } from '../services/userService'
import { getDefaultRole, roleLabels } from '../../auth/data/roles'

const columns = [
  { key: 'name', label: 'Nama' },
  { key: 'username', label: 'Username' },
  { key: 'role', label: 'Role' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Aksi' },
]
const roleBadge = {
  SUPER_ADMIN: 'badge-danger',
  HR: 'badge-info',
  HR_ASSISTANT: 'badge-warning',
  INTERNSHIP: 'badge-neutral',
}

const { roles, can, canCopyRole } = usePermission()
const canCreate = computed(() => can('users', 'create'))
const canEdit = computed(() => can('users', 'edit'))
const canDelete = computed(() => can('users', 'delete'))

// Role yang boleh diberikan: tidak melebihi akses sendiri (Super Admin hanya bisa diberikan Super Admin)
const assignableRoles = computed(() => roles.value.filter((r) => canCopyRole(r)))
const canAssign = (roleKey: string) => assignableRoles.value.some((r) => r.role === roleKey)

const rows = ref([])
const loading = ref(true)
const saving = ref(false)

const search = ref('')
const roleFilter = ref('')

const showForm = ref(false)
const showDelete = ref(false)
const deleteTarget = ref(null)
const editingId = ref(null)

const emptyForm = () => ({ name: '', username: '', password: '', role: getDefaultRole(), status: 'Aktif' })
const form = reactive(emptyForm())
const errors = reactive({ name: '', username: '', password: '', role: '' })

const filtered = computed(() => {
  const q = search.value.toLowerCase()
  return rows.value.filter((u) => {
    const matchQ = u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q)
    const matchRole = !roleFilter.value || u.role === roleFilter.value
    return matchQ && matchRole
  })
})

const { page, pageSize, total, paged, reset } = usePagination(filtered)
watch([search, roleFilter], reset)

async function load() {
  loading.value = true
  rows.value = await userService.getAll()
  loading.value = false
}

function resetErrors() {
  errors.role = ''
  errors.name = ''
  errors.username = ''
  errors.password = ''
}

function openCreate() {
  if (!canCreate.value) return
  editingId.value = null
  Object.assign(form, emptyForm())
  resetErrors()
  showForm.value = true
}

function openEdit(row) {
  if (!canEdit.value || !canAssign(row.role)) return
  editingId.value = row.id
  Object.assign(form, { name: row.name, username: row.username, password: '', role: row.role, status: row.status })
  resetErrors()
  showForm.value = true
}

function validate() {
  errors.name = form.name.trim() ? '' : 'Nama wajib diisi'
  errors.username = /^[a-z0-9._-]{3,}$/i.test(form.username) ? '' : 'Minimal 3 karakter, tanpa spasi'
  errors.password = editingId.value || form.password.length >= 6 ? '' : 'Password minimal 6 karakter'
  errors.role = canAssign(form.role) ? '' : 'Kamu tidak bisa memberikan role ini'
  return !errors.name && !errors.username && !errors.password && !errors.role
}

async function save() {
  if (!validate()) return
  saving.value = true
  const { password, ...payload } = form // password tidak disimpan di data dummy
  if (editingId.value) await userService.update(editingId.value, payload)
  else await userService.create(payload)
  saving.value = false
  showForm.value = false
  await load()
}

function askDelete(row) {
  if (!canDelete.value || !canAssign(row.role)) return
  deleteTarget.value = row
  showDelete.value = true
}

async function confirmDelete() {
  await userService.remove(deleteTarget.value.id)
  showDelete.value = false
  await load()
}

onMounted(load)
</script>

<template>
  <PageHeader title="Kelola User" subtitle="Atur akun pengguna dan hak akses">
    <template #actions>
      <BaseButton v-if="canCreate" class="w-full sm:w-auto" @click="openCreate">
        <Plus class="h-4 w-4" /> Tambah User
      </BaseButton>
    </template>
  </PageHeader>

  <PendingRegistrations />

  <BaseCard>
    <div class="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_220px]">
      <div class="relative">
        <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input v-model="search" class="input !pl-10" placeholder="Cari nama atau username..." />
      </div>
      <BaseInput v-model="roleFilter" as="select">
        <option value="">Semua role</option>
        <option v-for="(label, key) in roleLabels" :key="key" :value="key">{{ label }}</option>
      </BaseInput>
    </div>

    <DataTable :columns="columns" :rows="paged" :loading="loading" empty-text="User tidak ditemukan">
      <template #cell-name="{ row }">
        <span class="inline-flex items-center gap-2.5">
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
            {{ row.name.charAt(0).toUpperCase() }}
          </span>
          {{ row.name }}
        </span>
      </template>
      <template #cell-role="{ value }">
        <span class="badge" :class="roleBadge[value] ?? 'badge-neutral'">{{ roleLabels[value] }}</span>
      </template>
      <template #cell-status="{ value }"><StatusBadge :status="value" /></template>
      <template #cell-actions="{ row }">
        <span class="inline-flex gap-1">
          <BaseButton v-if="canEdit" variant="ghost" size="sm" :disabled="!canAssign(row.role)" @click="openEdit(row)">
            <Pencil class="h-4 w-4" /> Edit
          </BaseButton>
          <BaseButton v-if="canDelete" variant="ghost" size="sm" class="!text-rose-600" :disabled="!canAssign(row.role)" @click="askDelete(row)">
            <Trash2 class="h-4 w-4" /> Hapus
          </BaseButton>
        </span>
      </template>
    </DataTable>

    <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-5" />
  </BaseCard>

  <!-- Modal tambah / edit -->
  <BaseModal v-model="showForm" :title="editingId ? 'Edit User' : 'Tambah User'">
    <div class="space-y-4">
      <BaseInput v-model="form.name" label="Nama" placeholder="Nama lengkap" :error="errors.name" />
      <BaseInput v-model="form.username" label="Username" placeholder="contoh: andi" :error="errors.username" />
      <BaseInput
        v-if="!editingId"
        v-model="form.password"
        label="Password"
        type="password"
        placeholder="Minimal 6 karakter"
        :error="errors.password"
      />
      <div class="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
        <BaseInput v-model="form.role" label="Role" as="select" :error="errors.role">
          <option v-for="r in assignableRoles" :key="r.role" :value="r.role">{{ r.label }}</option>
        </BaseInput>
        <BaseInput v-model="form.status" label="Status" as="select">
          <option>Aktif</option>
          <option>Nonaktif</option>
        </BaseInput>
      </div>
    </div>
    <template #footer>
      <BaseButton variant="secondary" @click="showForm = false">Batal</BaseButton>
      <BaseButton :loading="saving" @click="save">Simpan</BaseButton>
    </template>
  </BaseModal>

  <!-- Modal konfirmasi hapus -->
  <BaseModal v-model="showDelete" title="Hapus user?">
    <SoftDeleteNotice class="mb-3" />
    <p class="text-sm text-slate-600">
      Akun <strong>{{ deleteTarget?.name }}</strong> akan dihapus.
    </p>
    <template #footer>
      <BaseButton variant="secondary" @click="showDelete = false">Batal</BaseButton>
      <BaseButton variant="danger" @click="confirmDelete">Hapus</BaseButton>
    </template>
  </BaseModal>
</template>
