<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-vue-next'
import { toISODate } from '../../utils/format'
import { rangePresets, formatRangeLabel } from '../../utils/dateRange'

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const POPOVER_WIDTH = 360
const STRIP = { start: 'rounded-l-full bg-brand-50', end: 'rounded-r-full bg-brand-50', middle: 'bg-brand-50' }

defineProps({
  label: String,
  placeholder: { type: String, default: 'Pilih rentang tanggal' },
})
const model = defineModel({ type: Object, default: () => ({ start: '', end: '' }) })

const root = ref(null)
const open = ref(false)
const alignRight = ref(false)
const view = ref(monthStart(new Date()))
const anchor = ref('')
const hover = ref('')
const today = toISODate()
const presets = rangePresets()

function monthStart(d) {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

const hasValue = computed(() => !!(model.value.start && model.value.end))
const monthTitle = computed(() => view.value.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }))
const hint = computed(() => (anchor.value ? 'Pilih tanggal akhir' : 'Pilih tanggal awal'))

const active = computed(() => {
  if (anchor.value) {
    const end = hover.value || anchor.value
    return anchor.value <= end ? [anchor.value, end] : [end, anchor.value]
  }
  return hasValue.value ? [model.value.start, model.value.end] : null
})

function position(iso) {
  const r = active.value
  if (!r || iso < r[0] || iso > r[1]) return ''
  if (r[0] === r[1]) return 'single'
  if (iso === r[0]) return 'start'
  if (iso === r[1]) return 'end'
  return 'middle'
}

const cells = computed(() => {
  const y = view.value.getFullYear()
  const m = view.value.getMonth()
  const offset = (new Date(y, m, 1).getDay() + 6) % 7
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(y, m, 1 - offset + i)
    const iso = toISODate(d)
    const pos = position(iso)
    return { iso, day: d.getDate(), current: d.getMonth() === m, pos, edge: ['start', 'end', 'single'].includes(pos) }
  })
})

const shift = (n) => (view.value = new Date(view.value.getFullYear(), view.value.getMonth() + n, 1))

function close() {
  open.value = false
  anchor.value = ''
  hover.value = ''
}

function toggle() {
  if (open.value) return close()
  const rect = root.value.getBoundingClientRect()
  alignRight.value = rect.left + POPOVER_WIDTH > window.innerWidth - 8
  view.value = monthStart(model.value.start ? new Date(`${model.value.start}T00:00:00`) : new Date())
  open.value = true
}

function apply({ start, end }) {
  model.value = { start, end }
  close()
}

function clear() {
  model.value = { start: '', end: '' }
  close()
}

function pick(iso) {
  if (!anchor.value) {
    anchor.value = iso
    return
  }
  apply(anchor.value <= iso ? { start: anchor.value, end: iso } : { start: iso, end: anchor.value })
}

const onPointerDown = (e) => open.value && !root.value?.contains(e.target) && close()
const onKeydown = (e) => e.key === 'Escape' && close()

onMounted(() => {
  document.addEventListener('pointerdown', onPointerDown)
  document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="root" class="relative">
    <label v-if="label" class="field-label">{{ label }}</label>

    <div class="relative">
      <button type="button" class="input flex w-full items-center gap-2 pr-10 text-left" aria-haspopup="dialog" :aria-expanded="open" @click="toggle">
        <CalendarDays class="h-4 w-4 shrink-0 text-slate-400" />
        <span class="truncate" :class="hasValue ? 'text-slate-800' : 'text-slate-400'">
          {{ hasValue ? formatRangeLabel(model) : placeholder }}
        </span>
      </button>
      <button
        v-if="hasValue"
        type="button"
        class="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        aria-label="Hapus rentang tanggal"
        @click="clear"
      >
        <X class="h-4 w-4" />
      </button>
    </div>

    <div
      v-if="open"
      role="dialog"
      aria-label="Pilih rentang tanggal"
      class="absolute z-30 mt-2 w-[min(22.5rem,calc(100vw-1rem))] rounded-2xl bg-white p-4 shadow-xl ring-1 ring-slate-200"
      :class="alignRight ? 'right-0' : 'left-0'"
    >
      <div class="mb-3 flex flex-wrap gap-1.5">
        <button
          v-for="p in presets"
          :key="p.label"
          type="button"
          class="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
          @click="apply(p)"
        >
          {{ p.label }}
        </button>
      </div>

      <div class="flex items-center justify-between">
        <button type="button" class="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100" aria-label="Bulan sebelumnya" @click="shift(-1)">
          <ChevronLeft class="h-4 w-4" />
        </button>
        <p class="text-sm font-semibold capitalize text-slate-800">{{ monthTitle }}</p>
        <button type="button" class="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100" aria-label="Bulan berikutnya" @click="shift(1)">
          <ChevronRight class="h-4 w-4" />
        </button>
      </div>

      <div class="mt-2 grid grid-cols-7 text-center text-[11px] font-semibold uppercase text-slate-400">
        <span v-for="w in WEEKDAYS" :key="w" class="py-1.5">{{ w }}</span>
      </div>

      <div class="grid grid-cols-7" @mouseleave="hover = ''">
        <div v-for="c in cells" :key="c.iso" class="py-0.5" :class="STRIP[c.pos]">
          <button
            type="button"
            class="mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm transition"
            :class="[
              c.edge ? 'bg-brand-600 font-semibold text-white shadow-sm' : c.current ? 'text-slate-700 hover:bg-slate-100' : 'text-slate-300 hover:bg-slate-100',
              c.iso === today && !c.edge && 'ring-1 ring-brand-400',
            ]"
            @click="pick(c.iso)"
            @mouseenter="hover = c.iso"
          >
            {{ c.day }}
          </button>
        </div>
      </div>

      <div class="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
        <span class="text-slate-500">{{ hint }}</span>
        <button v-if="hasValue" type="button" class="font-semibold text-rose-600 hover:text-rose-700" @click="clear">Hapus rentang</button>
      </div>
    </div>
  </div>
</template>
