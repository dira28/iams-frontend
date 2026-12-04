<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Plus, Search, Pencil, Trash2 } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import DataTable from '../../../shared/components/ui/DataTable.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import SoftDeleteNotice from '../../../shared/components/ui/SoftDeleteNotice.vue'
import { DEFAULT_ENTITY, ENTITIES, entityBySlug } from '../data/entities'
import { masterDataService } from '../services/masterDataService'
import { usePermission } from '../../settings/composables/usePermission'
import { usePagination } from '../../../shared/composables/usePagination'

const route = useRoute()
const router = useRouter()

const { can } = usePermission()
const canCreate = computed(() => can('master_data', 'create'))
const canEdit = computed(() => can('master_data', 'edit'))
const canDelete = computed(() => can('master_data', 'delete'))

// Master yang sedang dibuka ditentukan oleh bagian akhir URL
const entry = computed(() => entityBySlug(String(route.params.entity ?? '')))
const entity = computed(() => entry.value?.key ?? DEFAULT_ENTITY)
const config = computed(() => entry.value?.config ?? ENTITIES[DEFAULT_ENTITY])

watch(
  entry,
  (found) => {
    if (!found) router.replace(`/master-data/${ENTITIES[DEFAULT_ENTITY].slug}`)
  },
  { immediate: true },
)

const columns = computed(() => [
  ...config.value.columns,
  ...(canEdit.value || canDelete.value ? [{ key: 'actions', label: 'Aksi' }] : []),
])

const rows = ref<any[]>([])
const loading = ref(true)
const search = ref('')
const notice = ref('')
let noticeTimer: ReturnType<typeof setTimeout>

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return rows.value
  return rows.value.filter((r) => config.value.columns.some((c: any) => String(r[c.key] ?? '').toLowerCase().includes(q)))
})
const { page, pageSize, total, paged, reset: resetPage } = usePagination(filtered)

async function load() {
  loading.value = true
  rows.value = await masterDataService.list(entity.value)
  loading.value = false
}

function flash(message: string) {
  notice.value = message
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => (notice.value = ''), 3500)
}

// Pindah ke master lain lewat sidebar: kosongkan pencarian, tutup dialog, muat ulang data
watch(entity, () => {
  search.value = ''
  showForm.value = false
  showDelete.value = false
  resetPage()
  load()
})
watch(search, resetPage)

// ---------- Form tambah / edit ----------
const showForm = ref(false)
const saving = ref(false)
const editingId = ref<string | null>(null)
const form = reactive<Record<string, any>>({})
const errors = reactive<Record<string, string>>({})
const formError = ref('')

const optionsOf = (field: any) => (field.options ? masterDataService.options(field.options) : [])

function resetForm() {
  Object.keys(form).forEach((k) => delete form[k])
  config.value.fields.forEach((f: any) => {
    form[f.key] = f.default ?? (f.type === 'select' ? (optionsOf(f)[0]?.value ?? '') : '')
    errors[f.key] = ''
  })
  formError.value = ''
}

function openCreate() {
  editingId.value = null
  resetForm()
  showForm.value = true
}

function openEdit(row: any) {
  editingId.value = row.id
  resetForm()
  config.value.fields.forEach((f: any) => (form[f.key] = row[f.key]))
  showForm.value = true
}

function validate() {
  let ok = true
  for (const f of config.value.fields) {
    const v = form[f.key]
    let msg = ''
    if (f.required && (v === '' || v === null || v === undefined || (typeof v === 'string' && !v.trim()))) {
      msg = `${f.label} wajib diisi`
    } else if (f.type === 'number' && v !== '' && !Number.isFinite(Number(v))) {
      msg = 'Harus berupa angka'
    } else if (f.type === 'number' && f.min != null && Number(v) < f.min) {
      msg = `Minimal ${f.min}`
    }
    errors[f.key] = msg
    if (msg) ok = false
  }
  return ok
}

async function save() {
  formError.value = ''
  if (!validate()) return

  const payload = Object.fromEntries(
    config.value.fields.map((f: any) => [
      f.key,
      f.type === 'number' ? Number(form[f.key]) : typeof form[f.key] === 'string' ? form[f.key].trim() : form[f.key],
    ]),
  )

  const isEdit = !!editingId.value
  saving.value = true
  try {
    if (isEdit) await masterDataService.update(entity.value, editingId.value as string, payload)
    else await masterDataService.create(entity.value, payload)
    showForm.value = false
    flash(isEdit ? 'Perubahan disimpan' : 'Data ditambahkan')
    await load()
  } catch (e: any) {
    formError.value = e.message
  }
  saving.value = false
}

// ---------- Hapus ----------
const showDelete = ref(false)
const deleting = ref<any>(null)
const deleteError = ref('')

function askDelete(row: any) {
  deleting.value = row
  deleteError.value = ''
  showDelete.value = true
}

async function confirmDelete() {
  saving.value = true
  deleteError.value = ''
  try {
    await masterDataService.remove(entity.value, deleting.value.id)
    showDelete.value = false
    flash('Dipindahkan ke Data Terhapus')
    await load()
  } catch (e: any) {
    deleteError.value = e.message
  }
  saving.value = false
}

onMounted(load)
</script>

<template>
  <PageHeader :title="config.label" :subtitle="`Master Data | kelola data ${config.singular}`">
    <template #actions>
      <BaseButton v-if="canCreate" class="w-full sm:w-auto" @click="openCreate">
        <Plus class="h-4 w-4" /> Tambah {{ config.singular }}
      </BaseButton>
    </template>
  </PageHeader>

  <div class="card p-4 sm:p-5">
    <div class="relative mb-4 max-w-md">
      <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input v-model="search" class="input !pl-10" :placeholder="`Cari ${config.singular}...`" />
    </div>

    <p v-if="notice" class="mb-4 rounded-xl bg-emerald-50 px-3.5 py-3 text-sm text-emerald-700">{{ notice }}</p>

    <DataTable :columns="columns" :rows="paged" :loading="loading" :empty-text="`Belum ada data ${config.singular}`">
      <template #cell-radius="{ value }">{{ value }} m</template>
      <template #cell-actions="{ row }">
        <span class="inline-flex gap-1">
          <BaseButton v-if="canEdit" variant="ghost" size="sm" @click="openEdit(row)"><Pencil class="h-4 w-4" /> Edit</BaseButton>
          <BaseButton v-if="canDelete" variant="ghost" size="sm" class="!text-rose-600" @click="askDelete(row)">
            <Trash2 class="h-4 w-4" /> Hapus
          </BaseButton>
        </span>
      </template>
    </DataTable>

    <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-4" />
  </div>

  <!-- Tambah / edit -->
  <BaseModal v-model="showForm" :title="editingId ? `Edit ${config.singular}` : `Tambah ${config.singular}`">
    <form class="space-y-4" @submit.prevent="save">
      <template v-for="f in config.fields" :key="f.key">
        <div v-if="f.type === 'textarea'">
          <label class="field-label">{{ f.label }}</label>
          <textarea v-model="form[f.key]" rows="3" class="input !py-3" :class="errors[f.key] && 'input-error'" />
          <p v-if="errors[f.key]" class="mt-1 text-xs text-rose-600">{{ errors[f.key] }}</p>
        </div>

        <BaseInput v-else-if="f.type === 'select'" v-model="form[f.key]" :label="f.label" as="select" :error="errors[f.key]">
          <option v-for="o in optionsOf(f)" :key="o.value" :value="o.value">{{ o.label }}</option>
        </BaseInput>

        <div v-else>
          <BaseInput
            v-model="form[f.key]"
            :label="f.label"
            :type="f.type === 'number' ? 'number' : 'text'"
            step="any"
            :error="errors[f.key]"
          />
          <p v-if="f.hint && !errors[f.key]" class="mt-1 text-xs text-slate-400">{{ f.hint }}</p>
        </div>
      </template>

      <p v-if="formError" class="rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">{{ formError }}</p>
    </form>

    <template #footer>
      <BaseButton variant="secondary" @click="showForm = false">Batal</BaseButton>
      <BaseButton :loading="saving" @click="save">Simpan</BaseButton>
    </template>
  </BaseModal>

  <!-- Hapus -->
  <BaseModal v-model="showDelete" title="Hapus data?">
    <p class="text-sm text-slate-600">
      <strong>{{ deleting?.name }}</strong> akan dihapus dari {{ config.singular }}.
    </p>
    <SoftDeleteNotice class="mt-3" />
    <p v-if="deleteError" class="mt-3 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">{{ deleteError }}</p>
    <template #footer>
      <BaseButton variant="secondary" @click="showDelete = false">Batal</BaseButton>
      <BaseButton variant="danger" :loading="saving" @click="confirmDelete">Hapus</BaseButton>
    </template>
  </BaseModal>
</template>
