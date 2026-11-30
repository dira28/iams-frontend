<script setup lang="ts">
import { Check } from 'lucide-vue-next'

defineProps({ label: String, ariaLabel: String, disabled: Boolean })
const model = defineModel({ type: Boolean, default: false })
</script>

<template>
  <label
    class="inline-flex select-none items-center gap-2"
    :class="disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'"
  >
    <input v-model="model" type="checkbox" class="peer sr-only" :disabled="disabled" :aria-label="ariaLabel" />
    <span
      class="flex h-5 w-5 items-center justify-center rounded-md border border-slate-300 bg-white text-transparent transition peer-checked:border-brand-600 peer-checked:bg-brand-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500/40"
    >
      <Check class="h-3.5 w-3.5" stroke-width="3" />
    </span>
    <span v-if="label || $slots.default" class="text-sm text-slate-700"><slot>{{ label }}</slot></span>
  </label>
</template>
