<script setup lang="ts">
import StatusBadge from '../../../shared/components/ui/StatusBadge.vue'

defineProps({ name: String, nim: String, status: String })
</script>

<template>
  <article class="flex flex-col rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-100 sm:p-5">
    <header class="flex items-start justify-between gap-3">
      <div class="flex min-w-0 items-center gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 font-bold text-brand-700">
          {{ name?.charAt(0) }}
        </div>
        <div class="min-w-0">
          <p class="truncate font-semibold text-slate-800">{{ name }}</p>
          <p class="text-xs text-slate-500">NIM {{ nim }}</p>
        </div>
      </div>
      <StatusBadge :status="status" />
    </header>

    <div class="mt-4 flex-1 space-y-2 text-sm"><slot /></div>

    <footer v-if="$slots.actions" class="mt-4 flex gap-2"><slot name="actions" /></footer>
  </article>
</template>
