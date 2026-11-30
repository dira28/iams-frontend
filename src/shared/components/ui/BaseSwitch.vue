<script setup lang="ts">
defineProps({ label: String, disabled: Boolean })
const model = defineModel({ type: Boolean, default: false })
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="model"
    :aria-label="label"
    :disabled="disabled"
    class="relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50"
    :class="model ? 'bg-brand-600' : 'bg-slate-300'"
    @click="model = !model"
  >
    <span
      class="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
      :class="model && 'translate-x-5'"
    />
  </button>
</template>
