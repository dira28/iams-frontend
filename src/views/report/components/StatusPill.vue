<script setup lang="ts">
defineProps<{ tone: 'ok' | 'warn' | 'bad' | 'muted' }>()

const TONES = {
  ok: 'bg-emerald-50 text-emerald-700',
  warn: 'bg-amber-50 text-amber-700',
  bad: 'bg-rose-50 text-rose-700',
  muted: 'bg-slate-100 text-slate-500',
}
</script>

<template>
  <span class="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold" :class="TONES[tone]">
    <slot />
  </span>
</template>
