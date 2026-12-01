<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Check, X, Smartphone, CalendarDays, Paperclip } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import SegmentedTabs from '../../../shared/components/ui/SegmentedTabs.vue'
import FilterChips from '../../../shared/components/ui/FilterChips.vue'
import EmptyState from '../../../shared/components/ui/EmptyState.vue'
import ReasonModal from '../../../shared/components/ui/ReasonModal.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import ApprovalCard from '../components/ApprovalCard.vue'
import DeviceLimitControl from '../../device/components/DeviceLimitControl.vue'
import LeaveTypeBadge from '../../leave/components/LeaveTypeBadge.vue'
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
  <PageHeader title="Approval" subtitle="Setujui atau tolak pengajuan device dan izin peserta magang">
    <template #actions><DeviceLimitControl /></template>
  </PageHeader>

  <EmptyState v-if="!tabs.length" text="Kamu tidak punya akses ke menu approval." />

  <template v-else>
    <div class="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <SegmentedTabs v-model="tab" :options="tabs" />
      <FilterChips v-model="status" :options="STATUS_OPTIONS" />
    </div>

    <EmptyState v-if="loading || !total" :loading="loading" text="Tidak ada pengajuan" />

    <template v-else>
      <div class="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        <ApprovalCard v-for="r in paged" :key="`${tab}-${r.id}`" :name="r.name" :nim="r.nim" :status="r.status">
          <template v-if="tab === 'device'">
            <p class="flex items-center gap-2 text-slate-700"><Smartphone class="h-4 w-4 shrink-0 text-slate-400" /> {{ r.device }} ({{ r.os }})</p>
            <p class="flex justify-between gap-3"><span class="text-slate-500">ID device</span><span class="font-mono text-xs text-slate-700">{{ r.deviceId }}</span></p>
            <p class="flex justify-between gap-3"><span class="text-slate-500">Diajukan</span><span class="text-slate-700">{{ formatDateTime(r.requestedAt) }}</span></p>
          </template>

          <template v-else>
            <p class="flex items-center justify-between gap-3">
              <LeaveTypeBadge :type="r.type" />
              <span class="flex items-center gap-1.5 text-slate-600"><CalendarDays class="h-4 w-4 text-slate-400" /> {{ period(r) }}</span>
            </p>
            <p class="rounded-xl bg-slate-50 p-3 text-slate-600">{{ r.note }}</p>
            <p v-if="r.fileName" class="flex items-center gap-1.5 text-xs text-brand-600"><Paperclip class="h-3.5 w-3.5" /> {{ r.fileName }}</p>
          </template>

          <p v-if="r.status === 'Ditolak' && r.reason" class="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">Alasan: {{ r.reason }}</p>

          <template v-if="r.status === 'Menunggu' && (canApprove || canReject)" #actions>
            <button v-if="canApprove" class="btn btn-primary btn-sm flex-1" :disabled="busy" @click="decide(r, 'Disetujui')">
              <Check class="h-4 w-4" /> Setujui
            </button>
            <button v-if="canReject" class="btn btn-danger btn-sm flex-1" :disabled="busy" @click="askReject(r)">
              <X class="h-4 w-4" /> Tolak
            </button>
          </template>
        </ApprovalCard>
      </div>

      <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-5" />
    </template>
  </template>

  <ReasonModal v-model="showReject" title="Tolak pengajuan" label="Alasan penolakan" :loading="busy" @confirm="confirmReject" />
</template>
