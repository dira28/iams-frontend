<script setup>
import { computed, ref } from 'vue'
import { LogIn, LogOut, MapPin, PenLine, UserCheck, Clock, FileText, UserX } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import BaseCard from '../../../shared/components/ui/BaseCard.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import StatCard from '../../../shared/components/ui/StatCard.vue'
import DataTable from '../../../shared/components/ui/DataTable.vue'
import StatusBadge from '../../../shared/components/ui/StatusBadge.vue'
import ReportView from '../../report/components/ReportView.vue'
import ReportModal from '../components/ReportModal.vue'
import { useAuthStore } from '../../auth/store/auth'
import { useAttendance } from '../composables/useAttendance'
import { useNow } from '../composables/useNow'
import { formatDate, formatClock, toISODate } from '../../../shared/utils/format'

const auth = useAuthStore()
const now = useNow()
const { today, report, history, loading, errorMsg, cooldown, stage, checkedOut, duration, locked, load, submit } = useAttendance()

const showReport = ref(false)

const firstName = computed(() => auth.user?.name?.split(' ')[0] ?? '')
const dateLabel = computed(() =>
  now.value.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
)

const statusInfo = {
  in: { text: 'Belum absen', cls: 'badge-neutral' },
  out: { text: 'Sedang bekerja', cls: 'badge-info' },
  done: { text: 'Selesai hari ini', cls: 'badge-success' },
}

const month = computed(() => toISODate().slice(0, 7))
const count = (s) => history.value.filter((r) => r.date.startsWith(month.value) && r.status === s).length
const recent = computed(() => history.value.slice(0, 5))

const columns = [
  { key: 'date', label: 'Tanggal' },
  { key: 'checkIn', label: 'Masuk' },
  { key: 'checkOut', label: 'Pulang' },
  { key: 'status', label: 'Status' },
]

async function onAction() {
  if ((await submit()) === 'need-report') showReport.value = true
}

const label = (which, text) => (cooldown.value > 0 && stage.value === which ? `Tunggu ${cooldown.value}s` : text)
</script>

<template>
  <PageHeader :title="`Halo, ${firstName}`" :subtitle="dateLabel">
    <template #actions>
      <div class="rounded-xl bg-white px-4 py-2 text-xl font-bold tabular-nums text-slate-800 shadow-card ring-1 ring-slate-100">
        {{ formatClock(now) }}
      </div>
    </template>
  </PageHeader>

  <div class="grid gap-6 xl:grid-cols-3">
    <div class="space-y-6 xl:col-span-2">
      <BaseCard title="Absensi Hari Ini">
        <div class="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div class="flex-1">
            <div class="flex flex-wrap items-center gap-3">
              <span class="badge" :class="statusInfo[stage].cls">{{ statusInfo[stage].text }}</span>
              <span class="inline-flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin class="h-4 w-4 text-emerald-600" /> Kantor Pusat - Salatiga, dalam radius 50 m
              </span>
            </div>

            <div class="mt-5 grid grid-cols-3 gap-3">
              <div class="rounded-xl bg-slate-50 p-4">
                <p class="text-xs text-slate-500">Jam masuk</p>
                <p class="mt-1 text-xl font-bold tabular-nums text-slate-800">{{ today?.checkIn ?? '-' }}</p>
              </div>
              <div class="rounded-xl bg-slate-50 p-4">
                <p class="text-xs text-slate-500">Jam pulang</p>
                <p class="mt-1 text-xl font-bold tabular-nums text-slate-800">{{ checkedOut ? today.checkOut : '-' }}</p>
              </div>
              <div class="rounded-xl bg-slate-50 p-4">
                <p class="text-xs text-slate-500">Durasi</p>
                <p class="mt-1 text-xl font-bold text-slate-800">{{ duration }}</p>
              </div>
            </div>
          </div>

          <div class="flex w-full flex-col gap-3 md:w-52">
            <button class="btn btn-primary !min-h-12 w-full !text-base" :disabled="stage !== 'in' || locked" @click="onAction">
              <LogIn class="h-5 w-5" /> {{ label('in', 'Absen Masuk') }}
            </button>
            <button class="btn btn-danger !min-h-12 w-full !text-base" :disabled="stage !== 'out' || locked" @click="onAction">
              <LogOut class="h-5 w-5" /> {{ label('out', 'Absen Pulang') }}
            </button>
            <p v-if="cooldown > 0" class="text-center text-xs text-slate-400">Tombol aktif lagi dalam {{ cooldown }} detik</p>
          </div>
        </div>

        <p v-if="errorMsg" class="mt-4 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">{{ errorMsg }}</p>

        <div
          v-if="stage === 'out' && !report"
          class="mt-5 flex flex-col gap-3 rounded-xl bg-amber-50 p-4 ring-1 ring-amber-100 sm:flex-row sm:items-center sm:justify-between"
        >
          <p class="text-sm text-amber-800">Buat laporan aktivitas dulu sebelum absen pulang.</p>
          <BaseButton size="sm" @click="showReport = true"><PenLine class="h-4 w-4" /> Buat Laporan</BaseButton>
        </div>
      </BaseCard>

      <div class="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Hadir bulan ini" :value="count('Hadir')" :icon="UserCheck" tone="success" />
        <StatCard title="Terlambat" :value="count('Terlambat')" :icon="Clock" tone="warning" />
        <StatCard title="Izin" :value="count('Izin')" :icon="FileText" tone="info" />
        <StatCard title="Alpha" :value="count('Alpha')" :icon="UserX" tone="brand" />
      </div>

      <BaseCard title="Riwayat Terbaru">
        <DataTable :columns="columns" :rows="recent" :loading="loading">
          <template #cell-date="{ value }">{{ formatDate(value) }}</template>
          <template #cell-status="{ value }"><StatusBadge :status="value" /></template>
        </DataTable>
        <RouterLink to="/me/recap" class="mt-4 inline-block text-sm font-semibold text-brand-600 hover:text-brand-700">
          Lihat semua riwayat
        </RouterLink>
      </BaseCard>
    </div>

    <div class="space-y-6">
      <BaseCard title="Laporan Hari Ini">
        <template v-if="report">
          <ReportView :report="report" :user="auth.user" />
          <BaseButton variant="ghost" size="sm" class="mt-2" @click="showReport = true">Ubah laporan</BaseButton>
        </template>
        <div v-else class="py-4 text-center">
          <p class="text-sm text-slate-500">Belum ada laporan untuk hari ini.</p>
          <BaseButton class="mt-3" size="sm" :disabled="stage === 'in'" @click="showReport = true">
            <PenLine class="h-4 w-4" /> Buat Laporan
          </BaseButton>
          <p v-if="stage === 'in'" class="mt-2 text-xs text-slate-400">Absen masuk dulu untuk membuat laporan.</p>
        </div>
      </BaseCard>

      <BaseCard title="Info Magang">
        <dl class="space-y-3 text-sm">
          <div class="flex justify-between gap-4"><dt class="text-slate-500">Posisi</dt><dd class="text-right font-medium text-slate-800">{{ auth.user?.position ?? '-' }}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-slate-500">Perusahaan</dt><dd class="text-right font-medium text-slate-800">{{ auth.user?.company ?? '-' }}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-slate-500">Lokasi</dt><dd class="text-right font-medium text-slate-800">{{ auth.user?.location ?? '-' }}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-slate-500">Periode</dt><dd class="text-right font-medium text-slate-800">{{ auth.user?.period ?? '-' }}</dd></div>
        </dl>
      </BaseCard>
    </div>
  </div>

  <ReportModal v-model="showReport" :existing="report" @saved="load" />
</template>
