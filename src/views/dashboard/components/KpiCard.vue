<script setup lang="ts">
import { computed, type Component } from 'vue'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-vue-next'
import Sparkline from './Sparkline.vue'

const props = withDefaults(
  defineProps<{
    title: string
    value: number
    icon: Component
    tone: 'brand' | 'success' | 'warning' | 'info'
    delta?: number | null
    goodWhen?: 'up' | 'down' | 'none'
    caption?: string
    spark?: number[]
  }>(),
  { delta: null, goodWhen: 'none', caption: 'vs hari sebelumnya', spark: () => [] },
)

const TONES = {
  brand: { chip: 'bg-brand-50 text-brand-600', color: '#2563eb' },
  success: { chip: 'bg-emerald-50 text-emerald-600', color: '#10b981' },
  warning: { chip: 'bg-amber-50 text-amber-600', color: '#f59e0b' },
  info: { chip: 'bg-sky-50 text-sky-600', color: '#0ea5e9' },
} as const

const DELTA_CLASS = {
  good: 'bg-emerald-50 text-emerald-700',
  bad: 'bg-rose-50 text-rose-700',
  neutral: 'bg-slate-100 text-slate-600',
} as const

const tone = computed(() => TONES[props.tone])
const deltaKind = computed<keyof typeof DELTA_CLASS>(() => {
  if (!props.delta || props.goodWhen === 'none') return 'neutral'
  return props.delta > 0 === (props.goodWhen === 'up') ? 'good' : 'bad'
})
const deltaIcon = computed(() => (!props.delta ? Minus : props.delta > 0 ? ArrowUpRight : ArrowDownRight))
</script>

<template>
  <article class="group relative overflow-hidden rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-100 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
    <span class="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-15 blur-2xl" :style="{ background: tone.color }" />

    <div class="relative flex items-start justify-between gap-3">
      <div>
        <p class="text-sm font-medium text-slate-500">{{ title }}</p>
        <p class="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">{{ value }}</p>
      </div>
      <span class="flex h-11 w-11 items-center justify-center rounded-xl" :class="tone.chip"><component :is="icon" class="h-5 w-5" /></span>
    </div>

    <div class="relative mt-3 flex items-center gap-2 text-xs">
      <template v-if="delta !== null">
        <span class="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold" :class="DELTA_CLASS[deltaKind]">
          <component :is="deltaIcon" class="h-3.5 w-3.5" />{{ delta > 0 ? '+' : '' }}{{ delta }}
        </span>
        <span class="text-slate-400">{{ caption }}</span>
      </template>
      <span v-else class="text-slate-400">Peserta magang terdaftar</span>
    </div>

    <Sparkline v-if="spark.length > 1" :values="spark" :color="tone.color" class="relative mt-3" />
  </article>
</template>
