<script setup lang="ts">
import { CheckCircle2, XCircle, Info, X } from 'lucide-vue-next'
import { toasts, dismiss } from '../../composables/toastState'

const STYLES = {
  success: { icon: CheckCircle2, box: 'bg-emerald-50 text-emerald-800 ring-emerald-200', accent: 'text-emerald-600' },
  danger: { icon: XCircle, box: 'bg-rose-50 text-rose-800 ring-rose-200', accent: 'text-rose-600' },
  info: { icon: Info, box: 'bg-sky-50 text-sky-800 ring-sky-200', accent: 'text-sky-600' },
}
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end"
    aria-live="polite"
  >
    <TransitionGroup name="toast">
      <div
        v-for="t in toasts"
        :key="t.id"
        role="status"
        class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl p-4 shadow-lg ring-1"
        :class="STYLES[t.type].box"
      >
        <component :is="STYLES[t.type].icon" class="mt-0.5 h-5 w-5 shrink-0" :class="STYLES[t.type].accent" />
        <p class="flex-1 text-sm font-medium">{{ t.message }}</p>
        <button type="button" class="rounded-full p-0.5 opacity-60 transition hover:opacity-100" aria-label="Tutup" @click="dismiss(t.id)">
          <X class="h-4 w-4" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.25s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-0.75rem);
}
</style>
