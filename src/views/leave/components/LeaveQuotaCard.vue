<script setup lang="ts">
import { computed } from 'vue'
import { CalendarClock } from 'lucide-vue-next'
import type { LeaveQuota } from '../services/leaveLimitService'

const props = defineProps<{ quota: LeaveQuota }>()

const STATES = {
  ok: { chip: 'bg-emerald-50 text-emerald-600', bar: 'bg-emerald-500' },
  low: { chip: 'bg-amber-50 text-amber-600', bar: 'bg-amber-500' },
  empty: { chip: 'bg-rose-50 text-rose-600', bar: 'bg-rose-500' },
}

const percent = computed(() => (props.quota.limit ? Math.min(100, Math.round((props.quota.used / props.quota.limit) * 100)) : 100))
const state = computed(() => {
  const { remaining, limit } = props.quota
  return STATES[remaining === 0 ? 'empty' : remaining <= Math.ceil(limit * 0.25) ? 'low' : 'ok']
})
</script>

<template>
  <div class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
    <div class="flex items-center gap-3">
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" :class="state.chip"><CalendarClock class="h-5 w-5" /></span>
      <div class="min-w-0 flex-1">
        <p class="text-xs text-slate-500">Sisa jatah izin</p>
        <p class="text-lg font-bold text-slate-800">
          {{ quota.remaining }} <span class="text-sm font-medium text-slate-500">dari {{ quota.limit }} hari</span>
        </p>
      </div>
      <span class="shrink-0 text-xs font-semibold text-slate-500">{{ quota.used }} terpakai</span>
    </div>

    <div class="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
      <div class="h-full rounded-full transition-all duration-500" :class="state.bar" :style="{ width: percent + '%' }" />
    </div>

    <p class="mt-2 text-xs text-slate-500">
      Dihitung hari kerja (Senin-Jumat), pengajuan yang menunggu ikut dihitung.
      <template v-if="quota.excludeSick">Izin sakit tidak dihitung.</template>
    </p>
  </div>
</template>
