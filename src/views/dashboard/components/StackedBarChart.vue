<script setup lang="ts">
import { computed, ref } from 'vue'

type Series = { key: string; label: string; color: string; values: number[] }
const props = defineProps<{ labels: string[]; series: Series[] }>()

const W = 640
const H = 280
const PL = 34
const PR = 8
const PT = 12
const PB = 30
const innerW = W - PL - PR
const innerH = H - PT - PB

const hovered = ref<number | null>(null)

const totals = computed(() => props.labels.map((_, i) => props.series.reduce((s, x) => s + (x.values[i] ?? 0), 0)))
const step = computed(() => Math.max(1, Math.ceil(Math.max(...totals.value, 1) / 4)))
const yMax = computed(() => step.value * 4)
const ticks = computed(() => [0, 1, 2, 3, 4].map((i) => i * step.value))
const slot = computed(() => innerW / Math.max(props.labels.length, 1))
const barW = computed(() => Math.min(38, slot.value * 0.5))
const y = (v: number) => PT + innerH - (v / yMax.value) * innerH

const bars = computed(() =>
  props.labels.map((label, i) => {
    const x = PL + slot.value * i + (slot.value - barW.value) / 2
    let acc = 0
    const segs = props.series
      .map((s) => {
        const v = s.values[i] ?? 0
        const top = y(acc + v)
        const h = y(acc) - top
        acc += v
        return { key: s.key, color: s.color, v, y: top, h }
      })
      .filter((s) => s.v > 0)
    return { label, x, cx: x + barW.value / 2, segs, total: totals.value[i] }
  }),
)

const tip = computed(() => {
  const i = hovered.value
  if (i === null) return null
  return {
    left: `${(bars.value[i].cx / W) * 100}%`,
    label: props.labels[i],
    rows: props.series.map((s) => ({ label: s.label, color: s.color, value: s.values[i] ?? 0 })),
  }
})
</script>

<template>
  <div>
    <div class="mb-3 flex flex-wrap gap-x-4 gap-y-1.5">
      <span v-for="s in series" :key="s.key" class="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <span class="h-2.5 w-2.5 rounded-full" :style="{ background: s.color }" />{{ s.label }}
      </span>
    </div>

    <div class="relative">
      <svg :viewBox="`0 0 ${W} ${H}`" class="block h-auto w-full" role="img" aria-label="Tren kehadiran 7 hari terakhir">
        <g v-for="t in ticks" :key="t">
          <line :x1="PL" :x2="W - PR" :y1="y(t)" :y2="y(t)" stroke="#e2e8f0" :stroke-dasharray="t === 0 ? '' : '4 4'" />
          <text :x="PL - 8" :y="y(t) + 4" text-anchor="end" font-size="11" fill="#94a3b8">{{ t }}</text>
        </g>

        <g v-for="(b, i) in bars" :key="i">
          <rect v-if="hovered === i" :x="PL + slot * i" :y="PT" :width="slot" :height="innerH" rx="10" fill="#f1f5f9" />
          <rect
            v-for="s in b.segs" :key="s.key"
            :x="b.x" :y="s.y" :width="barW" :height="s.h" rx="4"
            :fill="s.color" stroke="#fff" stroke-width="1.5"
          />
          <text :x="b.cx" :y="H - 8" text-anchor="middle" font-size="12" :fill="hovered === i ? '#0f172a' : '#64748b'" :font-weight="hovered === i ? 600 : 400">{{ b.label }}</text>
          <rect
            :x="PL + slot * i" :y="PT" :width="slot" :height="innerH + PB" fill="transparent"
            @mouseenter="hovered = i" @mouseleave="hovered = null"
          />
        </g>
      </svg>

      <div
        v-if="tip"
        class="pointer-events-none absolute top-0 z-10 min-w-[8.5rem] -translate-x-1/2 rounded-xl bg-slate-900 px-3 py-2 text-xs text-white shadow-xl"
        :style="{ left: tip.left }"
      >
        <p class="mb-1 font-semibold">{{ tip.label }}</p>
        <p v-for="r in tip.rows" :key="r.label" class="flex items-center justify-between gap-4">
          <span class="inline-flex items-center gap-1.5"><span class="h-2 w-2 rounded-full" :style="{ background: r.color }" />{{ r.label }}</span>
          <span class="font-semibold">{{ r.value }}</span>
        </p>
      </div>
    </div>
  </div>
</template>
