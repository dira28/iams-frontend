<script setup lang="ts">
import { computed } from 'vue'
import { uniqueId } from '../../../shared/utils/uid'

const props = withDefaults(defineProps<{ values: number[]; color?: string; height?: number }>(), {
  color: '#2563eb',
  height: 44,
})

const W = 120
const id = uniqueId('spark')

const points = computed(() => {
  const v = props.values
  if (v.length < 2) return []
  const max = Math.max(...v, 1)
  const min = Math.min(...v, 0)
  const span = max - min || 1
  return v.map((n, i): [number, number] => [(i / (v.length - 1)) * W, props.height - 4 - ((n - min) / span) * (props.height - 10)])
})
const line = computed(() => points.value.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' '))
const area = computed(() => (points.value.length ? `${line.value} L${W} ${props.height} L0 ${props.height} Z` : ''))
</script>

<template>
  <svg :viewBox="`0 0 ${W} ${height}`" preserveAspectRatio="none" class="w-full" :style="{ height: `${height}px` }" aria-hidden="true">
    <defs>
      <linearGradient :id="id" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="color" stop-opacity="0.3" />
        <stop offset="100%" :stop-color="color" stop-opacity="0" />
      </linearGradient>
    </defs>
    <path :d="area" :fill="`url(#${id})`" />
    <path :d="line" fill="none" :stroke="color" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
  </svg>
</template>
