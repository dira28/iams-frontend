<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Check, X, Paperclip } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import SegmentedTabs from '../../../shared/components/ui/SegmentedTabs.vue'
import FilterChips from '../../../shared/components/ui/FilterChips.vue'
import EmptyState from '../../../shared/components/ui/EmptyState.vue'
import ReasonModal from '../../../shared/components/ui/ReasonModal.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import DataTable from '../../../shared/components/ui/DataTable.vue'
import StatusBadge from '../../../shared/components/ui/StatusBadge.vue'
import LeaveTypeBadge from '../../leave/components/LeaveTypeBadge.vue'
import DeviceLimitControl from '../../device/components/DeviceLimitControl.vue'
import { deviceService } from '../../device/services/deviceService'
import { leaveService } from '../../leave/services/leaveService'
import { usePermission } from '../../settings/composables/usePermission'
import { usePagination } from '../../../shared/composables/usePagination'
import { useToast } from '../../../shared/composables/useToast'
import { refreshBadges } from '../../notification/composables/useMenuBadges'
import { formatDate } from '../../../shared/utils/format'
import { formatDateTime } from '../../../shared/utils/datetime'

const MENU = { device: 'approval_device', leave: 'approval_leave' }
const SUBJECT = { device: 'Device', leave: 'Izin' }
const SETTERS = { device: deviceService.setStatus, leave: leaveService.setStatus }
const STATUS_OPTIONS = ['Menunggu', 'Disetujui', 'Ditolak', 'Semua'].map((v) => ({ value: v, label: v }))

const COLUMNS = {
  device: [
    { key: 'name', label: 'Peserta' },
    { key: 'device', label: 'Perangkat' },
    { key: 'deviceId', label: 'ID Device' },
    { key: 'requestedAt', label: 'Diajukan' },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: 'Aksi' },
  ],
  leave: [
    { key: 'name', label: 'Peserta' },
    { key: 'type', label: 'Jenis' },
    { key: 'period', label: 'Tanggal' },
    { key: 'note', label: 'Keterangan' },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: 'Aksi' },
  ],
}

const { can } = usePermission()
const toast = useToast()

const devices = ref([])
const leaves = ref([])
const loading = ref(true)
const busy = ref(false)
const status = ref('Menunggu')
const rejecting = ref(null)
const showReject = ref(false)

const lists = computed(() => ({ device: devices.value, leave: leaves.value }))
const pendingOf = (key) => lists.value[key].filter((r) => r.status === 'Menunggu').length

const tabs = computed(() =>
  [
    { value: 'device', label: 'Device Tambahan' },
    { value: 'leave', label: 'Izin' },
  ]
    .filter((t) => can(MENU[t.value]))
    .map((t) => ({ ...t, badge: pendingOf(t.value) })),
)

const tab = ref(tabs.value[0]?.value ?? 'device')
const columns = computed(() => COLUMNS[tab.value])
const canApprove = computed(() => can(MENU[tab.value], 'approve'))
const canReject = computed(() => can(MENU[tab.value], 'reject'))

const items = computed(() =>
  lists.value[tab.value].filter((r) => status.value === 'Semua' || r.status === status.value),
)

const { page, pageSize, total, paged, reset: resetPage } = usePagination(items)
watch([tab, status], resetPage)

const period = (l) =>
  l.endDate === l.startDate ? formatDate(l.startDate) : `${formatDate(l.startDate)} - ${formatDate(l.endDate)}`

async function load() {
  ;[devices.value, leaves.value] = await Promise.all([deviceService.getAll(), leaveService.getRequests()])
  loading.value = false
}

async function decide(item, nextStatus, reason = '') {
  busy.value = true
  await SETTERS[tab.value](item.id, nextStatus, reason)
  await load()
  busy.value = false
  refreshBadges()
  toast.decision(nextStatus === 'Disetujui', `${SUBJECT[tab.value]} ${item.name}`)
}

function askReject(item) {
  rejecting.value = item
  showReject.value = true
}

async function confirmReject(reason) {
  await decide(rejecting.value, 'Ditolak', reason)
  showReject.value = false
}

onMounted(load)
</script>

<template>
  <PageHeader title="Approval" subtitle="Setujui atau tolak pengajuan device tambahan dan izin peserta magang">
    <template #actions><DeviceLimitControl /></template>
  </PageHeader>

  <EmptyState v-if="!tabs.length" text="Kamu tidak punya akses ke menu approval." />

  <template v-else>
    <div class="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <SegmentedTabs v-model="tab" :options="tabs" />
      <FilterChips v-model="status" :options="STATUS_OPTIONS" />
    </div>

    <EmptyState v-if="loading || !total" :loading="loading" text="Tidak ada pengajuan" />

    <div v-else class="card p-4 sm:p-5">
      <DataTable :columns="columns" :rows="paged">
        <template #cell-name="{ row }">
          <div class="flex items-center gap-3">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
              {{ row.name?.charAt(0) }}
            </span>
            <div class="min-w-0">
              <p class="font-semibold text-slate-800">{{ row.name }}</p>
              <p class="text-xs text-slate-500">NIM {{ row.nim }}</p>
            </div>
          </div>
        </template>

        <template #cell-device="{ row }">
          <p class="font-medium text-slate-800">{{ row.device }}</p>
          <p class="text-xs text-slate-500">{{ row.os }}</p>
        </template>
        <template #cell-deviceId="{ value }"><span class="font-mono text-xs text-slate-600">{{ value }}</span></template>
        <template #cell-requestedAt="{ value }">{{ formatDateTime(value) }}</template>

        <template #cell-type="{ value }"><LeaveTypeBadge :type="value" /></template>
        <template #cell-period="{ row }">{{ period(row) }}</template>
        <template #cell-note="{ row }">
          <span class="block max-w-[16rem] truncate" :title="row.note">{{ row.note }}</span>
          <span v-if="row.fileName" class="mt-0.5 flex items-center gap-1 text-xs text-brand-600">
            <Paperclip class="h-3.5 w-3.5" /> {{ row.fileName }}
          </span>
        </template>

        <template #cell-status="{ row }">
          <StatusBadge :status="row.status" />
          <p v-if="row.status === 'Ditolak' && row.reason" class="mt-1 max-w-[14rem] whitespace-normal text-xs text-rose-600">
            Alasan: {{ row.reason }}
          </p>
        </template>

        <template #cell-actions="{ row }">
          <span v-if="row.status === 'Menunggu' && (canApprove || canReject)" class="inline-flex gap-2">
            <button v-if="canApprove" class="btn btn-primary btn-sm" :disabled="busy" @click="decide(row, 'Disetujui')">
              <Check class="h-4 w-4" /> Setujui
            </button>
            <button v-if="canReject" class="btn btn-danger btn-sm" :disabled="busy" @click="askReject(row)">
              <X class="h-4 w-4" /> Tolak
            </button>
          </span>
          <span v-else class="text-slate-300">-</span>
        </template>
      </DataTable>

      <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-4" />
    </div>
  </template>

  <ReasonModal v-model="showReject" title="Tolak pengajuan" label="Alasan penolakan" :loading="busy" @confirm="confirmReject" />
</template>
