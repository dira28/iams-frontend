<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import { leaveTypes } from '../data/leaveTypes'

defineProps({ columns: { type: [Number, String], default: 3 } })
const model = defineModel({ type: String, default: '' })

const GRID = {
  2: 'grid-cols-2',
  3: 'grid-cols-2 sm:grid-cols-3',
  wide: 'grid-cols-2 xl:grid-cols-3',
}
</script>

<template>
  <div class="grid gap-2.5" :class="GRID[columns]" role="radiogroup" aria-label="Jenis izin">
    <button
      v-for="t in leaveTypes"
      :key="t.value"
      type="button"
      role="radio"
      :aria-checked="model === t.value"
      class="relative flex flex-col items-start gap-2.5 rounded-2xl p-3.5 text-left ring-1 transition"
      :class="model === t.value ? 'bg-brand-50 ring-2 ring-brand-500' : 'bg-white ring-slate-200 hover:bg-slate-50'"
      @click="model = t.value"
    >
      <span class="flex h-10 w-10 items-center justify-center rounded-xl" :class="t.tone">
        <component :is="t.icon" class="h-5 w-5" />
      </span>
      <span>
        <span class="block text-sm font-semibold text-slate-800">{{ t.value }}</span>
        <span class="mt-0.5 block text-xs leading-snug text-slate-500">{{ t.description }}</span>
      </span>
      <span v-if="model === t.value" class="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white">
        <Check class="h-3 w-3" stroke-width="3" />
      </span>
    </button>
  </div>
</template>
