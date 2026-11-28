<script setup>
import { computed, ref } from 'vue'
import { MapPin, LogIn, LogOut, Check, PenLine } from 'lucide-vue-next'
import InternHero from '../../components/InternHero.vue'
import ReportModal from '../../components/ReportModal.vue'
import BaseButton from '../../../../shared/components/ui/BaseButton.vue'
import StatusBadge from '../../../../shared/components/ui/StatusBadge.vue'
import { useAuthStore } from '../../../auth/store/auth'
import { useAttendance } from '../../composables/useAttendance'
import { useNow } from '../../composables/useNow'
import { formatDate, formatClock } from '../../../../shared/utils/format'

const auth = useAuthStore()
const now = useNow()
const { today, report, history, errorMsg, cooldown, stage, checkedOut, duration, locked, load, submit } = useAttendance()

const showReport = ref(false)

const dateLabel = computed(() =>
  now.value.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
)

const actions = {
  in: { label: 'Absen Masuk', icon: LogIn, cls: 'from-brand-600 to-brand-500 shadow-brand-500/40', pulse: true },
  out: { label: 'Absen Pulang', icon: LogOut, cls: 'from-rose-500 to-orange-400 shadow-rose-500/40', pulse: true },
  done: { label: 'Selesai', icon: Check, cls: 'from-emerald-500 to-teal-400 shadow-emerald-500/40', pulse: false },
}
const action = computed(() => actions[stage.value])
const recent = computed(() => history.value.slice(0, 3))

async function onMainButton() {
  if ((await submit()) === 'need-report') showReport.value = true
}
</script>

<template>
  <InternHero subtitle="Halo," :title="auth.user?.name">
    <p class="mt-1 text-sm text-white/80">{{ dateLabel }}</p>
    <p class="mt-5 text-center text-5xl font-bold tabular-nums tracking-tight">{{ formatClock(now) }}</p>
  </InternHero>

  <div class="px-4 pb-6">
    <div class="m-card relative -mt-5 flex items-center gap-3 p-4">
      <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
        <MapPin class="h-5 w-5" />
      </div>
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-semibold text-slate-800">Kantor Pusat - Salatiga</p>
        <p class="text-xs text-slate-500">Dalam radius (50 meter)</p>
      </div>
      <span class="badge badge-success">Valid</span>
    </div>

    <div class="mt-8">
      <div class="relative mx-auto flex h-44 w-44 items-center justify-center">
        <span
          v-if="action.pulse && cooldown === 0"
          class="pulse-ring absolute inset-0 rounded-full bg-gradient-to-br"
          :class="action.cls"
        />
        <button
          class="relative flex h-36 w-36 flex-col items-center justify-center gap-1.5 rounded-full bg-gradient-to-br text-white shadow-xl transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-70 disabled:saturate-50"
          :class="action.cls"
          :disabled="locked"
          @click="onMainButton"
        >
          <span v-if="cooldown > 0" class="text-4xl font-bold tabular-nums">{{ cooldown }}</span>
          <component :is="action.icon" v-else class="h-9 w-9" />
          <span class="text-sm font-semibold">{{ cooldown > 0 ? 'Tunggu' : action.label }}</span>
        </button>
      </div>

      <p v-if="cooldown > 0" class="mt-3 text-center text-xs text-slate-400">Tombol aktif lagi dalam {{ cooldown }} detik</p>
      <p v-else-if="stage === 'in'" class="mt-3 text-center text-sm text-slate-500">Ketuk tombol untuk absen masuk</p>
      <p v-else-if="stage === 'done'" class="mt-3 text-center text-sm text-slate-500">Terima kasih, sampai jumpa besok!</p>

      <div v-if="stage === 'out'" class="mt-4">
        <div v-if="!report" class="flex items-center gap-3 rounded-2xl bg-amber-50 p-3.5 ring-1 ring-amber-100">
          <p class="flex-1 text-sm text-amber-800">Buat laporan aktivitas dulu sebelum absen pulang.</p>
          <BaseButton size="sm" @click="showReport = true"><PenLine class="h-4 w-4" /> Buat</BaseButton>
        </div>
        <div v-else class="flex items-center gap-3 rounded-2xl bg-emerald-50 p-3.5 ring-1 ring-emerald-100">
          <p class="flex-1 text-sm text-emerald-800">Laporan sudah dibuat. Kamu bisa absen pulang.</p>
          <button class="text-sm font-semibold text-emerald-700" @click="showReport = true">Ubah</button>
        </div>
      </div>

      <p v-if="errorMsg" class="mt-3 rounded-xl bg-rose-50 px-3.5 py-3 text-center text-sm text-rose-700">{{ errorMsg }}</p>
    </div>

    <div class="mt-6 grid grid-cols-3 gap-3">
      <div class="m-card p-3.5 text-center">
        <p class="text-xs text-slate-500">Masuk</p>
        <p class="mt-1 text-lg font-bold tabular-nums text-slate-800">{{ today?.checkIn ?? '-' }}</p>
      </div>
      <div class="m-card p-3.5 text-center">
        <p class="text-xs text-slate-500">Pulang</p>
        <p class="mt-1 text-lg font-bold tabular-nums text-slate-800">{{ checkedOut ? today.checkOut : '-' }}</p>
      </div>
      <div class="m-card p-3.5 text-center">
        <p class="text-xs text-slate-500">Durasi</p>
        <p class="mt-1 text-lg font-bold text-slate-800">{{ duration }}</p>
      </div>
    </div>

    <h2 class="mb-3 mt-7 text-sm font-semibold text-slate-800">Aktivitas terakhir</h2>
    <ul class="space-y-2.5">
      <li v-for="r in recent" :key="r.id" class="m-card flex items-center justify-between gap-3 p-3.5">
        <div>
          <p class="text-sm font-semibold text-slate-800">{{ formatDate(r.date) }}</p>
          <p class="text-xs text-slate-500">{{ r.checkIn }} - {{ r.checkOut }}</p>
        </div>
        <StatusBadge :status="r.status" />
      </li>
    </ul>
  </div>

  <ReportModal v-model="showReport" :existing="report" @saved="load" />
</template>
