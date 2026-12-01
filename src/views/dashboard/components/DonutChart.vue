<script setup lang="ts">
import { computed } from 'vue'

type Segment = { label: string; value: number; color: string }
const props = defineProps<{ segments: Segment[]; centerValue: string | number; centerLabel: string }>()

const R = 70
const C = 2 * Math.PI * R

const total = computed(() => props.segments.reduce((s, x) => s + x.value, 0))
const arcs = computed(() => {
  const visible = props.segments.filter((s) => s.value > 0)
  const gap = visible.length > 1 ? 3 : 0
  let offset = 0
  return visible.map((s) => {
    const len = (s.value / total.value) * C
    const arc = { color: s.color, dash: `${Math.max(len - gap, 0.5)} ${C}`, offset: -offset }
    offset += len
    return arc
  })
})
</script>

<template>
  <div class="flex flex-col items-center gap-5">
    <div class="relative h-44 w-44">
      <svg viewBox="0 0 200 200" class="h-full w-full" role="img" aria-label="Komposisi kehadiran hari ini">
        <circle cx="100" cy="100" :r="R" fill="none" stroke="#f1f5f9" stroke-width="22" />
        <circle
          v-for="(a, i) in arcs" :key="i"
          cx="100" cy="100" :r="R" fill="none" :stroke="a.color" stroke-width="22"
          :stroke-dasharray="a.dash" :stroke-dashoffset="a.offset" transform="rotate(-90 100 100)"
        />
      </svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center">
        <span class="text-3xl font-extrabold text-slate-900">{{ centerValue }}</span>
        <span class="text-xs font-medium text-slate-500">{{ centerLabel }}</span>
      </div>
    </div>

    <ul class="grid w-full grid-cols-2 gap-x-4 gap-y-2">
      <li v-for="s in segments" :key="s.label" class="flex items-center justify-between gap-2 text-sm">
        <span class="inline-flex items-center gap-2 text-slate-600"><span class="h-2.5 w-2.5 rounded-full" :style="{ background: s.color }" />{{ s.label }}</span>
        <span class="font-semibold text-slate-800">{{ s.value }}</span>
      </li>
    </ul>
  </div>
</template>
