<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Eye, FileText, Clock, CheckCircle2, Check, X, FileSpreadsheet, RotateCcw } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import BaseCard from '../../../shared/components/ui/BaseCard.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import StatCard from '../../../shared/components/ui/StatCard.vue'
import DataTable from '../../../shared/components/ui/DataTable.vue'
import StatusBadge from '../../../shared/components/ui/StatusBadge.vue'
import ReportView from '../components/ReportView.vue'
import TodayMonitor from '../components/TodayMonitor.vue'
import { reportService } from '../services/reportService'
import { usePermission } from '../../settings/composables/usePermission'
import { usePagination } from '../../../shared/composables/usePagination'
import { useToast } from '../../../shared/composables/useToast'
import { exportReports } from '../utils/reportExport'
import { formatDate } from '../../../shared/utils/format'

const COLUMNS = [
  { key: 'date', label: 'Tanggal' },
  { key: 'internName', label: 'Peserta' },
  { key: 'content', label: 'Hasil Kegiatan' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Aksi' },
]
const EMPTY_FILTERS = { search: '', dateFrom: '', dateTo: '', status: '' }

const { can } = usePermission()
const toast = useToast()
const canApprove = computed(() => can('report', 'approve'))
const canReject = computed(() => can('report', 'reject'))

const reports = ref([])
const loading = ref(true)
const busy = ref(false)
const exporting = ref(false)
const exportError = ref('')
const filters = reactive({ ...EMPTY_FILTERS })
const viewing = ref(null)
const showView = ref(false)

const hasFilter = computed(() => Object.values(filters).some(Boolean))
const countBy = (status) => reports.value.filter((r) => r.status === status).length
const viewUser = computed(() =>
  viewing.value ? { name: viewing.value.internName, position: viewing.value.position } : null,
)
const rangeError = computed(() =>
  filters.dateFrom && filters.dateTo && filters.dateTo < filters.dateFrom ? 'Tidak boleh sebelum tanggal awal' : '',
)

const rows = computed(() => {
  const q = filters.search.trim().toLowerCase()
  return reports.value.filter(
    (r) =>
      (!filters.dateFrom || r.date >= filters.dateFrom) &&
      (!filters.dateTo || r.date <= filters.dateTo) &&
      (!filters.status || r.status === filters.status) &&
      (!q || r.internName.toLowerCase().includes(q)),
  )
})

const { page, pageSize, total, paged, reset: resetPage } = usePagination(rows)
watch(filters, resetPage)

const resetFilters = () => Object.assign(filters, EMPTY_FILTERS)

async function load() {
  reports.value = await reportService.getAll()
  loading.value = false
}

function openView(row) {
  viewing.value = row
  showView.value = true
}

async function decide(status) {
  busy.value = true
  const { id, internName } = viewing.value
  await reportService.setStatus(id, status)
  await load()
  viewing.value = reports.value.find((r) => r.id === id)
  busy.value = false
  toast.decision(status === 'Disetujui', `Laporan ${internName}`)
}

async function exportExcel() {
  exporting.value = true
  exportError.value = ''
  try {
    await exportReports(rows.value, filters)
  } catch {
    exportError.value = 'Gagal mengekspor. Pastikan paket exceljs sudah terpasang (npm install exceljs).'
  }
  exporting.value = false
}

onMounted(load)
</script>

<template>
  <PageHeader title="Report" subtitle="Laporan aktivitas harian peserta magang" />

  <div class="mb-6 grid grid-cols-1 gap-4 min-[480px]:grid-cols-3">
    <StatCard title="Total laporan" :value="reports.length" :icon="FileText" tone="brand" />
    <StatCard title="Menunggu review" :value="countBy('Menunggu')" :icon="Clock" tone="warning" />
    <StatCard title="Disetujui" :value="countBy('Disetujui')" :icon="CheckCircle2" tone="success" />
  </div>

  <TodayMonitor />

  <BaseCard>
    <div class="mb-5 space-y-4">
      <div class="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
        <BaseInput v-model="filters.search" label="Cari peserta" />
        <BaseInput v-model="filters.dateFrom" label="Dari tanggal" type="date" />
        <BaseInput v-model="filters.dateTo" label="Sampai tanggal" type="date" :error="rangeError" />
        <BaseInput v-model="filters.status" label="Status" as="select">
          <option value="">Semua status</option>
          <option>Menunggu</option>
          <option>Disetujui</option>
          <option>Ditolak</option>
        </BaseInput>
      </div>

      <div class="flex flex-wrap justify-end gap-2">
        <BaseButton variant="secondary" :disabled="!hasFilter" @click="resetFilters"><RotateCcw class="h-4 w-4" /> Reset</BaseButton>
        <BaseButton :loading="exporting" :disabled="!total" @click="exportExcel"><FileSpreadsheet class="h-4 w-4" /> Export Excel</BaseButton>
      </div>
    </div>

    <p v-if="exportError" class="mb-4 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">{{ exportError }}</p>

    <DataTable :columns="COLUMNS" :rows="paged" :loading="loading" empty-text="Tidak ada laporan">
      <template #cell-date="{ value }">{{ formatDate(value) }}</template>
      <template #cell-content="{ value }"><span class="block max-w-xs truncate">{{ value }}</span></template>
      <template #cell-status="{ value }"><StatusBadge :status="value" /></template>
      <template #cell-actions="{ row }">
        <BaseButton variant="ghost" size="sm" @click="openView(row)"><Eye class="h-4 w-4" /> Lihat</BaseButton>
      </template>
    </DataTable>

    <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-5" />
  </BaseCard>

  <BaseModal v-model="showView" title="Detail Laporan">
    <ReportView v-if="viewing" :report="viewing" :user="viewUser" />
    <template v-if="viewing?.status === 'Menunggu' && (canApprove || canReject)" #footer>
      <button v-if="canReject" class="btn btn-danger" :disabled="busy" @click="decide('Ditolak')"><X class="h-4 w-4" /> Tolak</button>
      <button v-if="canApprove" class="btn btn-primary" :disabled="busy" @click="decide('Disetujui')"><Check class="h-4 w-4" /> Setujui</button>
    </template>
  </BaseModal>
</template>
