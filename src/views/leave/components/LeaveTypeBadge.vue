<script setup lang="ts">
import { computed } from 'vue'
import { leaveTypeMeta } from '../data/leaveTypes'

const props = defineProps({ type: String })
const meta = computed(() => leaveTypeMeta[props.type] ?? leaveTypeMeta.Lainnya)
</script>

<template>
  <span class="inline-flex items-center gap-2">
    <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" :class="meta.tone">
      <component :is="meta.icon" class="h-4 w-4" />
    </span>
    <span class="font-medium text-slate-800">{{ type }}</span>
  </span>
</template>
