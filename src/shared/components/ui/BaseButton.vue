<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next'
import type { PropType } from 'vue'

defineProps({
  variant: { type: String, default: 'primary' }, // primary | secondary | danger | ghost
  size: { type: String, default: 'md' },         // md | sm
  type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
  loading: Boolean,
  block: Boolean,
})
</script>

<template>
  <button
    :type="type"
    :disabled="loading"
    class="btn"
    :class="[`btn-${variant}`, size === 'sm' && 'btn-sm', block && 'w-full']"
  >
    <Loader2 v-if="loading" class="h-4 w-4 animate-spin" />
    <slot />
  </button>
</template>
