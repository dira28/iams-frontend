<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, CalendarCheck, ChevronRight, ClipboardCheck, Clock, FileText, Flame, UserPlus, Users } from 'lucide-vue-next'
import EmptyState from '../../../shared/components/ui/EmptyState.vue'
import KpiCard from '../components/KpiCard.vue'
import StackedBarChart from '../components/StackedBarChart.vue'
import DonutChart from '../components/DonutChart.vue'
import { dashboardService, STATUS_COLOR } from '../services/dashboardService'
import { useAuthStore } from '../../auth/store/auth'
import type { AttendanceStatus, DashboardSummary } from '../types'

// Adjust to your real routes
const LINKS = { approvals: '/approval', users: '/users', attendance: '/attendance' }

const auth = useAuthStore()
const summary = ref<DashboardSummary | null>(null)

const greeting = computed(() => {
  const h = new Date().getHours()
  return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'
})
const firstName = computed(() => auth.user?.name?.split(' ')[0] ?? '')
const refLabel = computed(() =>
  summary.value?.refDate
    ? new Date(`${summary.value.refDate}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : '',
)

const KPI_META = {
  total: { icon: Users, tone: 'brand', goodWhen: 'none' },
  hadir: { icon: CalendarCheck, tone: 'success', goodWhen: 'up' },
  terlambat: { icon: Clock, tone: 'warning', goodWhen: 'down' },
  izin: { icon: FileText, tone: 'info', goodWhen: 'none' },
} as const

const STATUS_PILL: Record<AttendanceStatus, string> = {
  Hadir: 'bg-emerald-50 text-emerald-700',
  Terlambat: 'bg-amber-50 text-amber-700',
  Izin: 'bg-sky-50 text-sky-700',
  Alpha: 'bg-rose-50 text-rose-700',
}
const AVATAR = ['bg-brand-50 text-brand-700', 'bg-emerald-50 text-emerald-700', 'bg-amber-50 text-amber-700', 'bg-sky-50 text-sky-700', 'bg-rose-50 text-rose-700']
const avatarClass = (name: string) => AVATAR[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % AVATAR.length]

const formatDay = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const maxLate = computed(() => Math.max(...(summary.value?.topLate.map((t) => t.count) ?? [1]), 1))

onMounted(async () => {
  summary.value = await dashboardService.getSummary()
})
</script>

<template>
  <EmptyState v-if="!summary" loading />

  <div v-else class="space-y-6">
    <!-- Hero -->
    <section class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-600 to-indigo-600 p-6 text-white shadow-card sm:p-8">
      <span class="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
      <span class="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-indigo-300/20 blur-3xl" />

      <div class="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="text-sm font-medium text-white/70">{{ refLabel }}</p>
          <h1 class="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{{ greeting }}, {{ firstName }}</h1>
          <p class="mt-2 max-w-md text-sm text-white/80">
            Ringkasan absensi peserta magang. Ada
            <b class="text-white">{{ summary.pending.approvals }} approval</b> dan
            <b class="text-white">{{ summary.pending.users }} akun</b> yang menunggu tindakanmu.
          </p>
        </div>

        <div class="w-full rounded-2xl bg-white/10 p-4 ring-1 ring-white/20 backdrop-blur lg:w-72">
          <div class="flex items-end justify-between">
            <span class="text-sm text-white/80">Tingkat kehadiran</span>
            <span class="text-3xl font-extrabold">{{ summary.rate }}%</span>
          </div>
          <div class="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
            <div class="h-full rounded-full bg-white transition-all duration-700" :style="{ width: `${summary.rate}%` }" />
          </div>
          <p class="mt-2 text-xs text-white/70">Hadir + terlambat dari {{ summary.todayTotal }} peserta</p>
        </div>
      </div>
    </section>

    <!-- KPI -->
    <section class="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        v-for="k in summary.kpis" :key="k.key"
        :title="k.title" :value="k.value" :delta="k.delta" :spark="k.spark"
        :icon="KPI_META[k.key].icon" :tone="KPI_META[k.key].tone" :good-when="KPI_META[k.key].goodWhen"
      />
    </section>

    <!-- Charts -->
    <section class="grid gap-5 xl:grid-cols-3">
      <div class="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-100 sm:p-6 xl:col-span-2">
        <header class="mb-4">
          <h2 class="text-base font-bold text-slate-800">Tren kehadiran</h2>
          <p class="text-sm text-slate-500">7 hari absensi terakhir</p>
        </header>
        <StackedBarChart :labels="summary.trend.labels" :series="summary.trend.series" />
      </div>

      <div class="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-100 sm:p-6">
        <header class="mb-4">
          <h2 class="text-base font-bold text-slate-800">Komposisi hari ini</h2>
          <p class="text-sm text-slate-500">Status absensi seluruh peserta</p>
        </header>
        <DonutChart :segments="summary.today" :center-value="`${summary.rate}%`" center-label="Hadir" />
      </div>
    </section>

    <!-- Bottom -->
    <section class="grid gap-5 xl:grid-cols-3">
      <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-100 xl:col-span-2">
        <header class="flex items-center justify-between px-5 py-4 sm:px-6">
          <h2 class="text-base font-bold text-slate-800">Absensi terbaru</h2>
          <RouterLink :to="LINKS.attendance" class="group inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100">Lihat semua <ArrowRight class="h-3.5 w-3.5 transition group-hover:translate-x-0.5" /></RouterLink>
        </header>

        <div class="overflow-x-auto">
          <table class="w-full min-w-[32rem] text-sm">
            <thead>
              <tr class="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th class="px-5 py-3 sm:px-6">Nama</th>
                <th class="px-3 py-3">Tanggal</th>
                <th class="px-3 py-3">Masuk</th>
                <th class="px-5 py-3 sm:px-6">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="(r, i) in summary.recent" :key="`${r.name}-${r.date}-${i}`" class="transition hover:bg-slate-50/70">
                <td class="px-5 py-3 sm:px-6">
                  <div class="flex items-center gap-3">
                    <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold" :class="avatarClass(r.name)">{{ r.name.charAt(0) }}</span>
                    <span class="font-medium text-slate-800">{{ r.name }}</span>
                  </div>
                </td>
                <td class="px-3 py-3 text-slate-600">{{ formatDay(r.date) }}</td>
                <td class="px-3 py-3 font-mono text-slate-600">{{ r.checkIn ?? '-' }}</td>
                <td class="px-5 py-3 sm:px-6">
                  <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold" :class="STATUS_PILL[r.status]">
                    <span class="h-1.5 w-1.5 rounded-full" :style="{ background: STATUS_COLOR[r.status] }" />{{ r.status }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="space-y-5">
        <div class="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-100">
          <h2 class="text-base font-bold text-slate-800">Perlu tindakan</h2>
          <div class="mt-3 space-y-2.5">
            <RouterLink :to="LINKS.approvals" class="group flex items-center gap-3 rounded-xl bg-slate-50 p-3 transition hover:bg-brand-50">
              <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm"><ClipboardCheck class="h-5 w-5" /></span>
              <span class="min-w-0 flex-1">
                <span class="block text-sm font-semibold text-slate-800">Approval menunggu</span>
                <span class="block text-xs text-slate-500">{{ summary.pending.approvals }} pengajuan belum diproses</span>
              </span>
              <ChevronRight class="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5" />
            </RouterLink>
            <RouterLink :to="LINKS.users" class="group flex items-center gap-3 rounded-xl bg-slate-50 p-3 transition hover:bg-brand-50">
              <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm"><UserPlus class="h-5 w-5" /></span>
              <span class="min-w-0 flex-1">
                <span class="block text-sm font-semibold text-slate-800">Akun baru</span>
                <span class="block text-xs text-slate-500">{{ summary.pending.users }} akun menunggu persetujuan</span>
              </span>
              <ChevronRight class="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5" />
            </RouterLink>
          </div>
        </div>

        <div class="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-100">
          <h2 class="flex items-center gap-2 text-base font-bold text-slate-800"><Flame class="h-4 w-4 text-amber-500" /> Paling sering terlambat</h2>
          <p class="text-xs text-slate-500">Dalam 7 hari absensi terakhir</p>

          <p v-if="!summary.topLate.length" class="mt-4 text-sm text-slate-400">Tidak ada keterlambatan</p>
          <ul v-else class="mt-4 space-y-3.5">
            <li v-for="t in summary.topLate" :key="t.name">
              <div class="flex items-center justify-between text-sm">
                <span class="truncate font-medium text-slate-700">{{ t.name }}</span>
                <span class="shrink-0 font-semibold text-slate-800">{{ t.count }}x</span>
              </div>
              <div class="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                <div class="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500" :style="{ width: `${(t.count / maxLate) * 100}%` }" />
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>
