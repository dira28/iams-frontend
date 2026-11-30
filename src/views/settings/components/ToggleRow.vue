<script setup lang="ts">
import BaseSwitch from '../../../shared/components/ui/BaseSwitch.vue'

defineProps({ title: String, description: String, disabled: Boolean })
const model = defineModel({ type: Boolean, default: false })
</script>

<template>
  <div class="flex items-center justify-between gap-4 rounded-xl bg-slate-50 p-4">
    <div class="min-w-0">
      <p class="text-sm font-semibold text-slate-800">{{ title }}</p>
      <p class="text-xs text-slate-500">{{ description }}</p>
    </div>
    <BaseSwitch v-model="model" :label="title" :disabled="disabled" />
  </div>
</template>
