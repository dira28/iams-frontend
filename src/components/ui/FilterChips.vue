<script setup>
// options: [{ value, label }]
defineProps({ options: { type: Array, required: true } })
const model = defineModel({ type: [String, Number], default: '' })
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-for="o in options"
      :key="o.value"
      type="button"
      class="min-h-9 rounded-full px-4 text-xs font-semibold ring-1 transition"
      :class="model === o.value ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50'"
      @click="model = o.value"
    >
      {{ o.label }}
    </button>
  </div>
</template>
