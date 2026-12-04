<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ChevronDown, ClipboardList, Copy, Eye, EyeOff, FileText, LogOut, MessageCircle, RefreshCw, Search, UserX } from 'lucide-vue-next'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import { monitorService } from '../services/monitorService'
import type { TodayRow } from '../types'
import { buildMonitorMessage, MONITOR_KINDS } from '../utils/monitorMessage'
import type { MonitorKind, MonitorLists } from '../utils/monitorMessage'
import { useToast } from '../../../shared/composables/useToast'
import { copyText } from '../../../shared/utils/clipboard'

const SECTIONS = [
  {
    key: 'in' as const,
    title: 'Belum hadir',
    hint: 'Belum absen masuk',
    empty: 'Semua peserta sudah absen masuk',
    icon: UserX,
    grad: 'from-rose-500 to-pink-500',
    soft: 'bg-rose-50 text-rose-700',
    ring: 'ring-rose-300',
  },
  {
    key: 'out' as const,
    title: 'Belum pulang',
    hint: 'Sudah masuk, belum absen pulang',
    empty: 'Semua yang masuk sudah absen pulang',
    icon: LogOut,
    grad: 'from-amber-500 to-orange-500',
    soft: 'bg-amber-50 text-amber-700',
    ring: 'ring-amber-300',
  },
  {
    key: 'report' as const,
    title: 'Belum report',
    hint: 'Belum membuat laporan kegiatan',
    empty: 'Semua peserta sudah membuat laporan',
    icon: FileText,
    grad: 'from-violet-500 to-indigo-500',
    soft: 'bg-violet-50 text-violet-700',
    ring: 'ring-violet-300',
  },
]
const AVATARS = [
  'from-brand-500 to-sky-400',
  'from-violet-500 to-fuchsia-400',
  'from-emerald-500 to-teal-400',
  'from-amber-500 to-orange-400',
  'from-rose-500 to-pink-400',
  'from-indigo-500 to-blue-400',
]

const toast = useToast()

const rows = ref<TodayRow[]>([])
const loading = ref(true)
const updatedAt = ref(new Date())
const filter = ref<MonitorKind | ''>('')
const search = ref('')
const collapsed = ref(false)
const showMessage = ref(true)

const avatarOf = (name: string) => AVATARS[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % AVATARS.length]
const byName = (a: TodayRow, b: TodayRow) => a.name.localeCompare(b.name, 'id')

// Same rules as the WhatsApp message: people on leave only show up under "in"
const lists = computed<MonitorLists>(() => {
  const sorted = [...rows.value].sort(byName)
  return {
    in: sorted.filter((r) => !r.checkIn),
    out: sorted.filter((r) => !r.onLeave && r.checkIn && !r.checkOut),
    report: sorted.filter((r) => !r.onLeave && !r.hasReport),
  }
})

const leaveCount = computed(() => rows.value.filter((r) => r.onLeave).length)
const counts = computed(() => ({
  in: lists.value.in.filter((r) => !r.onLeave).length,
  out: lists.value.out.length,
  report: lists.value.report.length,
}))

const active = computed(() => rows.value.filter((r) => !r.onLeave))
const completeCount = computed(() => active.value.filter((r) => r.checkIn && r.checkOut && r.hasReport).length)
const percent = computed(() => (active.value.length ? Math.round((completeCount.value / active.value.length) * 100) : 0))
const isDemo = computed(() => rows.value.some((r) => r.demo))

const matches = (r: TodayRow) => {
  const q = search.value.trim().toLowerCase()
  return !q || r.name.toLowerCase().includes(q) || r.nim.includes(q) || r.school.toLowerCase().includes(q)
}
const visibleLists = computed<MonitorLists>(() => ({
  in: lists.value.in.filter(matches),
  out: lists.value.out.filter(matches),
  report: lists.value.report.filter(matches),
}))
const shownKinds = computed<MonitorKind[]>(() => (filter.value ? [filter.value] : MONITOR_KINDS))
const sectionsShown = computed(() => SECTIONS.filter((s) => shownKinds.value.includes(s.key)))

const message = computed(() => buildMonitorMessage(visibleLists.value, updatedAt.value, shownKinds.value))
const messageCount = computed(
  () => new Set(shownKinds.value.flatMap((k) => visibleLists.value[k].map((r) => r.nim))).size,
)
const hasContent = computed(() => shownKinds.value.some((k) => visibleLists.value[k].length))

// Bold text in the message is wrapped in *...*
const bubbleLines = computed(() =>
  message.value.split('\n').map((line) =>
    line
      .split(/(\*[^*]+\*)/)
      .filter(Boolean)
      .map((t) => (t.length > 2 && t.startsWith('*') && t.endsWith('*') ? { text: t.slice(1, -1), bold: true } : { text: t, bold: false })),
  ),
)

const dateLabel = computed(() =>
  updatedAt.value.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
)
const timeLabel = computed(() =>
  updatedAt.value.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replaceAll('.', ':'),
)
const clockLabel = computed(() => timeLabel.value.slice(0, 5))

const toggleFilter = (key: MonitorKind) => (filter.value = filter.value === key ? '' : key)

async function load() {
  loading.value = true
  rows.value = await monitorService.getToday()
  updatedAt.value = new Date()
  loading.value = false
}

async function copyMessage() {
  if (await copyText(message.value)) toast.success('Pesan disalin')
  else toast.danger('Gagal menyalin')
}

function openWhatsApp() {
  window.open(`https://wa.me/?text=${encodeURIComponent(message.value)}`, '_blank', 'noopener')
}

onMounted(load)
</script>

<template>
  <section class="relative mb-6 overflow-hidden rounded-3xl bg-white shadow-xl shadow-slate-200/60 ring-1 ring-slate-100">
    <div class="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-amber-50 via-orange-50/40 to-transparent" />

    <header class="relative flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
      <div class="flex items-center gap-3.5">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/30">
          <ClipboardList class="h-6 w-6" />
        </span>
        <div>
          <h2 class="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-800">
            Pantauan hari ini
            <span v-if="isDemo" class="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">Data contoh</span>
          </h2>
          <p class="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-slate-500">
            {{ dateLabel }}
            <span class="inline-flex items-center gap-1.5">
              <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> diperbarui {{ timeLabel }}
            </span>
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <BaseButton variant="secondary" size="sm" :loading="loading" @click="load"><RefreshCw class="h-4 w-4" /> Perbarui</BaseButton>
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 hover:text-slate-800"
          :aria-expanded="!collapsed"
          :aria-label="collapsed ? 'Tampilkan pantauan' : 'Sembunyikan pantauan'"
          @click="collapsed = !collapsed"
        >
          <ChevronDown class="h-4 w-4 transition-transform duration-200" :class="collapsed && '-rotate-90'" />
        </button>
      </div>
    </header>

    <div v-if="collapsed" class="relative flex flex-wrap gap-2 px-5 pb-5 sm:px-6">
      <span v-for="s in SECTIONS" :key="s.key" class="rounded-full px-3 py-1 text-xs font-semibold" :class="counts[s.key] ? s.soft : 'bg-slate-100 text-slate-400'">
        {{ counts[s.key] }} {{ s.title.toLowerCase() }}
      </span>
    </div>

    <div v-else class="relative space-y-5 px-5 pb-6 sm:px-6">
      <div>
        <div class="flex items-baseline justify-between gap-3 text-sm text-slate-600">
          <p>
            <b class="text-slate-800">{{ completeCount }}</b> dari <b class="text-slate-800">{{ active.length }}</b> peserta sudah lengkap
            <span v-if="leaveCount" class="text-slate-400"> | {{ leaveCount }} izin</span>
          </p>
          <p class="font-bold text-emerald-600">{{ percent }}%</p>
        </div>
        <div class="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
          <div class="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500" :style="{ width: percent + '%' }" />
        </div>
      </div>

      <div class="grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
        <button
          v-for="s in SECTIONS"
          :key="s.key"
          type="button"
          class="group flex items-center gap-3.5 rounded-2xl bg-white p-4 text-left shadow-md shadow-slate-200/70 ring-1 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
          :class="filter === s.key ? [s.ring, 'ring-2'] : 'ring-slate-100'"
          :aria-pressed="filter === s.key"
          @click="toggleFilter(s.key)"
        >
          <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-md" :class="counts[s.key] ? ['bg-gradient-to-br', s.grad] : 'bg-slate-200'">
            <component :is="s.icon" class="h-6 w-6" />
          </span>
          <span>
            <span class="block text-3xl font-extrabold leading-none tabular-nums" :class="counts[s.key] ? 'text-slate-800' : 'text-slate-300'">{{ counts[s.key] }}</span>
            <span class="mt-1 block text-xs font-medium text-slate-500">
              {{ s.title }}<template v-if="s.key === 'in' && leaveCount"> | +{{ leaveCount }} izin</template>
            </span>
          </span>
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="relative w-full sm:max-w-xs">
          <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input v-model="search" class="input !pl-10" placeholder="Cari nama, NIM, atau sekolah..." />
        </div>
        <button v-if="filter" type="button" class="text-xs font-semibold text-brand-600 hover:text-brand-700" @click="filter = ''">Hapus filter</button>

        <BaseButton variant="secondary" size="sm" class="ml-auto" @click="showMessage = !showMessage">
          <component :is="showMessage ? EyeOff : Eye" class="h-4 w-4" />
          {{ showMessage ? 'Sembunyikan pesan' : 'Tampilkan pesan' }}
        </BaseButton>
      </div>

      <div class="grid items-start gap-5" :class="showMessage && 'lg:grid-cols-[minmax(0,1fr)_21rem]'">
        <div class="grid gap-4" :class="showMessage ? 'grid-cols-1' : 'md:grid-cols-2 xl:grid-cols-3'">
          <article v-for="s in sectionsShown" :key="s.key" class="overflow-hidden rounded-2xl bg-white shadow-md shadow-slate-200/70 ring-1 ring-slate-100">
            <header class="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
              <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow" :class="s.grad"><component :is="s.icon" class="h-4.5 w-4.5" /></span>
              <div class="min-w-0 flex-1">
                <p class="text-sm font-bold text-slate-800">{{ s.title }}</p>
                <p class="truncate text-xs text-slate-500">{{ s.hint }}</p>
              </div>
              <span class="rounded-full px-2.5 py-1 text-xs font-bold tabular-nums" :class="visibleLists[s.key].length ? s.soft : 'bg-slate-100 text-slate-400'">
                {{ visibleLists[s.key].length }}
              </span>
            </header>

            <p v-if="loading && !rows.length" class="px-4 py-8 text-center text-sm text-slate-400">Memuat...</p>
            <p v-else-if="!lists[s.key].length" class="bg-emerald-50/60 px-4 py-8 text-center text-sm font-medium text-emerald-700">{{ s.empty }}</p>
            <p v-else-if="!visibleLists[s.key].length" class="px-4 py-8 text-center text-sm text-slate-400">Tidak ada yang cocok dengan pencarian</p>

            <ul v-else class="max-h-72 divide-y divide-slate-50 overflow-y-auto">
              <li v-for="r in visibleLists[s.key]" :key="r.nim" class="flex items-center gap-3 px-4 py-2.5 transition hover:bg-slate-50">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-sm font-bold text-white" :class="avatarOf(r.name)">
                  {{ r.name.charAt(0).toUpperCase() }}
                </span>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold text-slate-800">{{ r.name }}</p>
                  <p class="truncate text-xs text-slate-500">{{ r.school || '-' }}</p>
                </div>
                <span v-if="r.onLeave" class="shrink-0 rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-700">Izin</span>
                <span v-else-if="s.key === 'out'" class="shrink-0 text-xs font-semibold tabular-nums text-slate-500">Masuk {{ r.checkIn }}</span>
              </li>
            </ul>
          </article>
        </div>

        <aside v-if="showMessage" class="overflow-hidden rounded-2xl shadow-lg shadow-slate-200/70 ring-1 ring-slate-200 lg:sticky lg:top-4">
          <header class="flex items-center gap-3 bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-white">
            <span class="flex h-9 w-9 items-center justify-center rounded-full bg-white/20"><MessageCircle class="h-4.5 w-4.5" /></span>
            <div>
              <p class="text-sm font-semibold leading-tight">Pesan WhatsApp</p>
              <p class="text-[11px] text-white/80">{{ messageCount }} peserta<template v-if="filter || search"> (sesuai filter)</template></p>
            </div>
          </header>

          <div class="max-h-96 overflow-auto bg-[#efeae2] p-3">
            <div class="ml-auto max-w-[96%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-800 shadow-sm">
              <p v-for="(line, i) in bubbleLines" :key="i" class="min-h-[1.2em] whitespace-pre-wrap break-words">
                <span v-for="(part, j) in line" :key="j" :class="part.bold && 'font-semibold'">{{ part.text }}</span>
              </p>
              <p class="mt-1 text-right text-[10px] text-slate-500">{{ clockLabel }} ✓✓</p>
            </div>
          </div>

          <div class="flex flex-wrap gap-2 bg-white p-3">
            <BaseButton variant="secondary" size="sm" :disabled="!hasContent" @click="copyMessage"><Copy class="h-4 w-4" /> Salin</BaseButton>
            <button class="btn btn-primary btn-sm flex-1 !bg-emerald-600 hover:!bg-emerald-700" :disabled="!hasContent" @click="openWhatsApp">
              <MessageCircle class="h-4 w-4" /> Kirim lewat WhatsApp
            </button>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>
