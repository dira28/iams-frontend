<script setup lang="ts">
import type { PropType } from 'vue'
// options: [{ value, label, badge? }]
defineProps({ options: { type: Array as PropType<any[]>, required: true } })
const model = defineModel({ type: String, default: '' })
</script>

<template>
  <div class="inline-flex w-fit rounded-xl bg-slate-100 p-1" role="tablist">
    <button
      v-for="o in options"
      :key="o.value"
      type="button"
      role="tab"
      :aria-selected="model === o.value"
      class="flex min-h-10 items-center gap-2 rounded-lg px-5 text-sm font-semibold transition"
      :class="model === o.value ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'"
      @click="model = o.value"
    >
      {{ o.label }}
      <span v-if="o.badge" class="rounded-full bg-rose-500 px-1.5 text-[11px] font-bold leading-5 text-white">{{ o.badge }}</span>
    </button>
  </div>
</template>
