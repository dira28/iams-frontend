<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({ count: { type: Number, default: 0 } })
const text = computed(() => (props.count > 99 ? '99+' : String(props.count)))
</script>

<template>
  <span
    v-if="count > 0"
    class="ml-auto inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-semibold leading-none text-white shadow-sm"
    :aria-label="`${count} menunggu`"
  >
    {{ text }}
  </span>
</template>
