<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Pencil, Plus, Search, Trash2 } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import BaseCard from '../../../shared/components/ui/BaseCard.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import DataTable from '../../../shared/components/ui/DataTable.vue'
import StatusBadge from '../../../shared/components/ui/StatusBadge.vue'
import { attendanceService } from '../services/attendanceService'
import { useAuthStore } from '../../auth/store/auth'
import { useToast } from '../../../shared/composables/useToast'
import { formatDate } from '../../../shared/utils/format'
import { formatDateTime } from '../../../shared/utils/datetime'

const columns = [
  { key: 'name', label: 'Nama' },
  { key: 'date', label: 'Tanggal' },
  { key: 'checkIn', label: 'Masuk' },
  { key: 'checkOut', label: 'Pulang' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Aksi' },
]
const STATUSES = ['Hadir', 'Terlambat', 'Izin', 'Alpha']

const auth = useAuthStore()
const toast = useToast()

const rows = ref<any[]>([])
const loading = ref(true)
const saving = ref(false)

const search = ref('')
const statusFilter = ref('')

const showForm = ref(false)
const showDelete = ref(false)
const deleteTarget = ref<any>(null)
const editingId = ref<number | null>(null)

const emptyForm = () => ({ name: '', date: '', checkIn: '', checkOut: '', status: 'Hadir', editNote: '' })
const form = reactive(emptyForm())
const errors = reactive({ name: '', date: '', checkIn: '', checkOut: '', editNote: '' })

const absent = computed(() => form.status === 'Izin' || form.status === 'Alpha')
const filtered = computed(() =>
  rows.value.filter((r) => {
    const matchName = r.name.toLowerCase().includes(search.value.toLowerCase())
    const matchStatus = !statusFilter.value || r.status === statusFilter.value
    return matchName && matchStatus
  }),
)

// Izin dan Alpha tidak punya jam masuk/pulang
watch(
  () => form.status,
  (s) => {
    if (s === 'Izin' || s === 'Alpha') Object.assign(form, { checkIn: '', checkOut: '' })
  },
)

const timeOf = (v: string) => (v && v !== '-' ? v : '')
const editInfo = (row: any) =>
  `Diubah oleh ${row.editedBy}, ${formatDateTime(row.editedAt, { year: true })}. Alasan: ${row.editNote || '-'}`

async function load() {
  loading.value = true
  rows.value = await attendanceService.getAll()
  loading.value = false
}

function clearErrors() {
  Object.assign(errors, { name: '', date: '', checkIn: '', checkOut: '', editNote: '' })
}

function openForm() {
  editingId.value = null
  Object.assign(form, emptyForm())
  clearErrors()
  showForm.value = true
}

function openEdit(row: any) {
  editingId.value = row.id
  Object.assign(form, {
    name: row.name,
    date: row.date,
    checkIn: timeOf(row.checkIn),
    checkOut: timeOf(row.checkOut),
    status: row.status,
    editNote: '',
  })
  clearErrors()
  showForm.value = true
}

function validate(): boolean {
  const creating = !editingId.value
  errors.name = !creating || form.name.trim() ? '' : 'Nama wajib diisi'
  errors.date = !creating || form.date ? '' : 'Tanggal wajib diisi'
  errors.checkIn = absent.value || form.checkIn ? '' : 'Jam masuk wajib diisi'
  errors.checkOut =
    absent.value || !form.checkOut || !form.checkIn || form.checkOut >= form.checkIn ? '' : 'Tidak boleh lebih awal dari jam masuk'
  errors.editNote = creating || form.editNote.trim() ? '' : 'Alasan perubahan wajib diisi'
  return !errors.name && !errors.date && !errors.checkIn && !errors.checkOut && !errors.editNote
}

async function save() {
  if (!validate()) return
  saving.value = true
  const times = {
    checkIn: absent.value ? '-' : form.checkIn,
    checkOut: absent.value || !form.checkOut ? '-' : form.checkOut,
    status: form.status,
  }
  if (editingId.value) {
    await attendanceService.update(editingId.value, { ...times, editNote: form.editNote.trim() }, auth.user?.name ?? '-')
    toast.success(`Absensi ${form.name} diperbarui`)
  } else {
    await attendanceService.create({ name: form.name.trim(), date: form.date, ...times })
    toast.success('Absensi ditambahkan')
  }
  saving.value = false
  showForm.value = false
  await load()
}

function askDelete(row: any) {
  deleteTarget.value = row
  showDelete.value = true
}

async function confirmDelete() {
  await attendanceService.remove(deleteTarget.value.id)
  showDelete.value = false
  await load()
}

onMounted(load)
</script>

<template>
  <PageHeader title="Data Absensi" subtitle="Kelola data absensi peserta magang">
    <template #actions>
      <BaseButton class="w-full sm:w-auto" @click="openForm">
        <Plus class="h-4 w-4" /> Tambah Absensi
      </BaseButton>
    </template>
  </PageHeader>

  <BaseCard>
    <div class="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_200px]">
      <div class="relative">
        <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input v-model="search" class="input !pl-10" placeholder="Cari nama..." />
      </div>
      <BaseInput v-model="statusFilter" as="select">
        <option value="">Semua status</option>
        <option v-for="s in STATUSES" :key="s">{{ s }}</option>
      </BaseInput>
    </div>

    <DataTable :columns="columns" :rows="filtered" :loading="loading" empty-text="Data tidak ditemukan">
      <template #cell-date="{ value }">{{ formatDate(value) }}</template>
      <template #cell-status="{ row, value }">
        <span class="inline-flex flex-wrap items-center gap-2">
          <StatusBadge :status="value" />
          <span
            v-if="row.editedBy"
            class="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700"
            :title="editInfo(row)"
          >
            <Pencil class="h-3 w-3" /> Diedit
          </span>
        </span>
      </template>
      <template #cell-actions="{ row }">
        <span class="inline-flex gap-1">
          <BaseButton variant="ghost" size="sm" @click="openEdit(row)"><Pencil class="h-4 w-4" /> Edit</BaseButton>
          <BaseButton variant="ghost" size="sm" class="!text-rose-600" @click="askDelete(row)">
            <Trash2 class="h-4 w-4" /> Hapus
          </BaseButton>
        </span>
      </template>
    </DataTable>
  </BaseCard>

  <!-- Modal tambah / edit -->
  <BaseModal v-model="showForm" :title="editingId ? 'Edit Absensi' : 'Tambah Absensi'">
    <div class="space-y-4">
      <div v-if="editingId" class="rounded-xl bg-slate-50 p-3.5 text-sm">
        <p class="font-semibold text-slate-800">{{ form.name }}</p>
        <p class="text-slate-500">{{ formatDate(form.date) }}</p>
      </div>
      <template v-else>
        <BaseInput v-model="form.name" label="Nama" placeholder="Nama peserta" :error="errors.name" />
        <BaseInput v-model="form.date" label="Tanggal" type="date" :error="errors.date" />
      </template>

      <BaseInput v-model="form.status" label="Status" as="select">
        <option v-for="s in STATUSES" :key="s">{{ s }}</option>
      </BaseInput>

      <div class="grid grid-cols-2 gap-3">
        <BaseInput v-model="form.checkIn" label="Jam masuk" type="time" :disabled="absent" :error="errors.checkIn" />
        <BaseInput v-model="form.checkOut" label="Jam pulang" type="time" :disabled="absent" :error="errors.checkOut" />
      </div>
      <p v-if="absent" class="-mt-2 text-xs text-slate-500">Status {{ form.status }} tidak memiliki jam masuk dan pulang.</p>

      <div v-if="editingId">
        <label class="field-label">Alasan perubahan</label>
        <textarea
          v-model="form.editNote"
          rows="3"
          class="input !py-3"
          :class="errors.editNote && 'input-error'"
          placeholder="Contoh: lupa absen pulang, jam diperbaiki sesuai konfirmasi mentor"
        />
        <p v-if="errors.editNote" class="mt-1 text-xs text-rose-600">{{ errors.editNote }}</p>
        <p v-else class="mt-1 text-xs text-slate-500">Perubahan dicatat beserta nama kamu dan waktunya.</p>
      </div>
    </div>
    <template #footer>
      <BaseButton variant="secondary" @click="showForm = false">Batal</BaseButton>
      <BaseButton :loading="saving" @click="save">Simpan</BaseButton>
    </template>
  </BaseModal>

  <!-- Modal konfirmasi hapus -->
  <BaseModal v-model="showDelete" title="Hapus data?">
    <p class="text-sm text-slate-600">
      Data absensi <strong>{{ deleteTarget?.name }}</strong> akan dihapus.
    </p>
    <template #footer>
      <BaseButton variant="secondary" @click="showDelete = false">Batal</BaseButton>
      <BaseButton variant="danger" @click="confirmDelete">Hapus</BaseButton>
    </template>
  </BaseModal>
</template>
