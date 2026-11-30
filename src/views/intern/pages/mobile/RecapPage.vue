<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import InternHero from '../../components/InternHero.vue'
import ReportView from '../../../report/components/ReportView.vue'
import BaseModal from '../../../../shared/components/ui/BaseModal.vue'
import BasePagination from '../../../../shared/components/ui/BasePagination.vue'
import DateRangePicker from '../../../../shared/components/ui/DateRangePicker.vue'
import EmptyState from '../../../../shared/components/ui/EmptyState.vue'
import StatusBadge from '../../../../shared/components/ui/StatusBadge.vue'
import { useAuthStore } from '../../../auth/store/auth'
import { myAttendanceService } from '../../services/myAttendanceService'
import { usePagination } from '../../../../shared/composables/usePagination'
import { inRange } from '../../../../shared/utils/dateRange'
import { formatDate } from '../../../../shared/utils/format'

const TABS = [
  { k: 'attendance', l: 'Kehadiran' },
  { k: 'reports', l: 'Laporan' },
]

const auth = useAuthStore()

const tab = ref('attendance')
const history = ref([])
const reports = ref([])
const loading = ref(true)
const range = ref({ start: '', end: '' })
const viewing = ref(null)
const showView = ref(false)

const rows = computed(() => (tab.value === 'attendance' ? history.value : reports.value).filter((r) => inRange(r.date, range.value)))

const { page, pageSize, total, paged, reset } = usePagination(rows, { pageSize: 5 })
watch([tab, range], reset)

function openView(r) {
  viewing.value = r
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
  <InternHero title="Rekap" subtitle="Riwayat kehadiran dan laporan" />

  <div class="px-4 pb-6">
    <div class="m-card relative -mt-5 grid grid-cols-2 gap-1 p-1">
      <button
        v-for="t in TABS"
        :key="t.k"
        class="min-h-10 rounded-xl text-sm font-semibold transition"
        :class="tab === t.k ? 'bg-brand-600 text-white' : 'text-slate-500'"
        @click="tab = t.k"
      >
        {{ t.l }}
      </button>
    </div>

    <DateRangePicker v-model="range" class="mt-4" placeholder="Semua tanggal" />

    <EmptyState v-if="loading || !total" class="mt-4" :loading="loading" text="Tidak ada data pada rentang ini" />

    <template v-else>
      <ul v-if="tab === 'attendance'" class="mt-4 space-y-2.5">
        <li v-for="r in paged" :key="r.id" class="m-card flex items-center justify-between gap-3 p-3.5">
          <div>
            <p class="text-sm font-semibold text-slate-800">{{ formatDate(r.date) }}</p>
            <p class="text-xs text-slate-500">{{ r.checkIn }} - {{ r.checkOut }}</p>
          </div>
          <StatusBadge :status="r.status" />
        </li>
      </ul>

      <ul v-else class="mt-4 space-y-2.5">
        <li v-for="r in paged" :key="r.id">
          <button class="m-card flex w-full items-center justify-between gap-3 p-3.5 text-left" @click="openView(r)">
            <div class="min-w-0">
              <p class="text-sm font-semibold text-slate-800">{{ formatDate(r.date) }}</p>
              <p class="truncate text-xs text-slate-500">{{ r.content }}</p>
            </div>
            <StatusBadge :status="r.status" />
          </button>
        </li>
      </ul>

      <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-5" />
    </template>
  </div>

  <BaseModal v-model="showView" title="Detail Laporan">
    <ReportView v-if="viewing" :report="viewing" :user="auth.user" />
  </BaseModal>
</template>
