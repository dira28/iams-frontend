<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Check, X, ChevronDown, UserPlus } from 'lucide-vue-next'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import DataTable from '../../../shared/components/ui/DataTable.vue'
import ReasonModal from '../../../shared/components/ui/ReasonModal.vue'
import { registrationService } from '../services/registrationService'
import { deviceService } from '../../device/services/deviceService'
import { usePermission } from '../../settings/composables/usePermission'
import { usePagination } from '../../../shared/composables/usePagination'
import { useToast } from '../../../shared/composables/useToast'
import { refreshBadges } from '../../notification/composables/useMenuBadges'
import { formatDateTime } from '../../../shared/utils/datetime'

const COLUMNS = [
  { key: 'name', label: 'Peserta' },
  { key: 'school', label: 'Asal sekolah' },
  { key: 'placement', label: 'Penempatan' },
  { key: 'period', label: 'Periode' },
  { key: 'device', label: 'Perangkat' },
  { key: 'registeredAt', label: 'Mendaftar' },
  { key: 'actions', label: 'Aksi' },
]

// Kartu bisa disembunyikan; pilihan terakhir diingat (default: tersembunyi)
const OPEN_KEY = 'iams_pending_open'
const readOpen = () => {
  try {
    return localStorage.getItem(OPEN_KEY) === '1'
  } catch {
    return false
  }
}

const { can } = usePermission()
const toast = useToast()
const canEdit = computed(() => can('users', 'edit'))

const items = ref([])
const devices = ref({}) // nim -> perangkat yang dipakai saat daftar
const loaded = ref(false)
const busy = ref(false)
const rejecting = ref(null)
const showReject = ref(false)
const open = ref(readOpen())

watch(open, (v) => {
  try {
    localStorage.setItem(OPEN_KEY, v ? '1' : '0')
  } catch {}
})

const { page, pageSize, total, paged } = usePagination(items, { pageSize: 5 })

const toRows = (list) =>
  list.map((r) => ({
    ...r,
    id: r.username,
    placement: `${r.branch} - ${r.position}`,
    device: devices.value[r.nim]?.device ?? '-',
  }))

async function load() {
  items.value = await registrationService.getPending()
  const lists = await Promise.all(items.value.map((r) => deviceService.getByNim(r.nim)))
  devices.value = Object.fromEntries(
    items.value.map((r, i) => [r.nim, lists[i].find((d) => d.source === 'registration') ?? lists[i][0] ?? null]),
  )
  loaded.value = true
}

async function approve(item) {
  busy.value = true
  await registrationService.approve(item.username)
  await load()
  busy.value = false
  refreshBadges()
  toast.decision(true, `Akun dan perangkat ${item.name}`)
}

function askReject(item) {
  rejecting.value = item
  showReject.value = true
}

async function confirmReject(reason) {
  const { username, name } = rejecting.value
  busy.value = true
  await registrationService.reject(username, reason)
  showReject.value = false
  await load()
  busy.value = false
  refreshBadges()
  toast.decision(false, `Pendaftaran ${name}`)
}

onMounted(load)
</script>

<template>
  <section v-if="loaded && total" class="card mb-6 overflow-hidden">
    <button
      type="button"
      class="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-slate-50/70 sm:px-6"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="flex min-w-0 items-center gap-3">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <UserPlus class="h-5 w-5" />
        </span>
        <span class="min-w-0">
          <span class="flex items-center gap-2 font-semibold text-slate-800">
            Pendaftaran Baru <span class="badge badge-warning">{{ total }}</span>
          </span>
          <span class="block truncate text-xs text-slate-500">
            {{ open ? 'Klik untuk menyembunyikan' : 'Klik untuk menampilkan daftar pendaftar' }}
          </span>
        </span>
      </span>
      <ChevronDown class="h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200" :class="open && 'rotate-180'" />
    </button>

    <div v-show="open" class="border-t border-slate-100 p-4 sm:p-6">
      <p v-if="canEdit" class="mb-4 text-xs text-slate-500">Persetujuan berlaku untuk akun dan perangkat yang dipakai mendaftar sekaligus.</p>

      <DataTable :columns="COLUMNS" :rows="toRows(paged)">
        <template #cell-name="{ row }">
          <div class="flex items-center gap-3">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
              {{ row.name.charAt(0).toUpperCase() }}
            </span>
            <div class="min-w-0">
              <p class="font-semibold text-slate-800">{{ row.name }}</p>
              <p class="text-xs text-slate-500">NIM {{ row.nim }} | @{{ row.username }}</p>
            </div>
          </div>
        </template>
        <template #cell-registeredAt="{ value }">{{ value ? formatDateTime(value) : '-' }}</template>
        <template #cell-actions="{ row }">
          <span v-if="canEdit" class="inline-flex gap-2">
            <button class="btn btn-primary btn-sm" :disabled="busy" @click="approve(row)"><Check class="h-4 w-4" /> Setujui</button>
            <button class="btn btn-danger btn-sm" :disabled="busy" @click="askReject(row)"><X class="h-4 w-4" /> Tolak</button>
          </span>
          <span v-else class="text-slate-300">-</span>
        </template>
      </DataTable>

      <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-4" />
    </div>
  </section>

  <ReasonModal v-model="showReject" title="Tolak pendaftaran" label="Alasan penolakan" :loading="busy" @confirm="confirmReject" />
</template>
