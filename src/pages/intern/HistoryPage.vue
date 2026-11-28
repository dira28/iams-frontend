<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { Eye } from 'lucide-vue-next'
import PageHeader from '../../components/ui/PageHeader.vue'
import BaseCard from '../../components/ui/BaseCard.vue'
import BaseButton from '../../components/ui/BaseButton.vue'
import BaseInput from '../../components/ui/BaseInput.vue'
import BaseModal from '../../components/ui/BaseModal.vue'
import BasePagination from '../../components/ui/BasePagination.vue'
import DateRangePicker from '../../components/ui/DateRangePicker.vue'
import SegmentedTabs from '../../components/ui/SegmentedTabs.vue'
import DataTable from '../../components/ui/DataTable.vue'
import StatusBadge from '../../components/ui/StatusBadge.vue'
import ReportView from '../../components/intern/ReportView.vue'
import { useAuthStore } from '../../stores/auth'
import { myAttendanceService } from '../../services/myAttendanceService'
import { usePagination } from '../../composables/usePagination'
import { inRange } from '../../utils/dateRange'
import { formatDate } from '../../utils/format'

const TABS = [
  { value: 'attendance', label: 'Kehadiran' },
  { value: 'reports', label: 'Laporan' },
]
const ATTENDANCE_COLUMNS = [
  { key: 'date', label: 'Tanggal' },
  { key: 'checkIn', label: 'Masuk' },
  { key: 'checkOut', label: 'Pulang' },
  { key: 'status', label: 'Status' },
]
const REPORT_COLUMNS = [
  { key: 'date', label: 'Tanggal' },
  { key: 'content', label: 'Hasil Kegiatan' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Aksi' },
]

const auth = useAuthStore()

const tab = ref('attendance')
const history = ref([])
const reports = ref([])
const loading = ref(true)
const range = ref({ start: '', end: '' })
const statusFilter = ref('')
const viewing = ref(null)
const showView = ref(false)

const attendanceRows = computed(() =>
  history.value.filter((r) => inRange(r.date, range.value) && (!statusFilter.value || r.status === statusFilter.value)),
)
const reportRows = computed(() => reports.value.filter((r) => inRange(r.date, range.value)))
const current = computed(() => (tab.value === 'attendance' ? attendanceRows.value : reportRows.value))

const { page, pageSize, total, paged, reset } = usePagination(current)
watch([tab, range, statusFilter], reset)

function openView(row) {
  viewing.value = row
  showView.value = true
}

onMounted(async () => {
  ;[history.value, reports.value] = await Promise.all([
    myAttendanceService.getHistory(),
    myAttendanceService.getReports(),
  ])
  loading.value = false
})
</script>

<template>
  <PageHeader title="Rekap Aktivitas" subtitle="Riwayat kehadiran dan laporan harianmu" />

  <BaseCard>
    <div class="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <SegmentedTabs v-model="tab" :options="TABS" />

      <div class="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:w-[30rem]">
        <DateRangePicker v-model="range" label="Rentang tanggal" placeholder="Semua tanggal" />
        <BaseInput v-if="tab === 'attendance'" v-model="statusFilter" label="Status" as="select">
          <option value="">Semua status</option>
          <option>Hadir</option>
          <option>Terlambat</option>
          <option>Izin</option>
          <option>Alpha</option>
        </BaseInput>
      </div>
    </div>

    <DataTable v-if="tab === 'attendance'" :columns="ATTENDANCE_COLUMNS" :rows="paged" :loading="loading" empty-text="Tidak ada data">
      <template #cell-date="{ value }">{{ formatDate(value) }}</template>
      <template #cell-status="{ value }"><StatusBadge :status="value" /></template>
    </DataTable>

    <DataTable v-else :columns="REPORT_COLUMNS" :rows="paged" :loading="loading" empty-text="Tidak ada laporan">
      <template #cell-date="{ value }">{{ formatDate(value) }}</template>
      <template #cell-content="{ value }"><span class="block max-w-md truncate">{{ value }}</span></template>
      <template #cell-status="{ value }"><StatusBadge :status="value" /></template>
      <template #cell-actions="{ row }">
        <BaseButton variant="ghost" size="sm" @click="openView(row)"><Eye class="h-4 w-4" /> Lihat</BaseButton>
      </template>
    </DataTable>

    <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-5" />
  </BaseCard>

  <BaseModal v-model="showView" title="Detail Laporan">
    <ReportView v-if="viewing" :report="viewing" :user="auth.user" />
  </BaseModal>
</template>
