<script setup lang="ts">
import { computed } from 'vue'
import { Check } from 'lucide-vue-next'

const props = defineProps({
  stage: { type: String, required: true },
  hasReport: Boolean,
})

const STYLES = {
  done: { dot: 'bg-emerald-500 text-white', text: 'text-slate-700' },
  current: { dot: 'bg-brand-600 text-white ring-4 ring-brand-100', text: 'font-semibold text-brand-700' },
  pending: { dot: 'bg-slate-100 text-slate-400', text: 'text-slate-400' },
}

const toState = (done, current) => (done ? 'done' : current ? 'current' : 'pending')

const steps = computed(() => {
  const working = props.stage === 'out'
  return [
    { label: 'Absen masuk', state: toState(props.stage !== 'in', props.stage === 'in') },
    { label: 'Laporan harian', state: toState(props.hasReport, working && !props.hasReport) },
    { label: 'Absen pulang', state: toState(props.stage === 'done', working && props.hasReport) },
  ]
})
</script>

<template>
  <ol class="flex items-start" aria-label="Progres absensi hari ini">
    <li v-for="(s, i) in steps" :key="s.label" class="relative flex flex-1 flex-col items-center gap-2 text-center">
      <span
        v-if="i"
        class="absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2"
        :class="steps[i - 1].state === 'done' ? 'bg-emerald-400' : 'bg-slate-200'"
      />
      <span class="relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition" :class="STYLES[s.state].dot">
        <Check v-if="s.state === 'done'" class="h-4 w-4" stroke-width="3" />
        <template v-else>{{ i + 1 }}</template>
      </span>
      <span class="text-xs" :class="STYLES[s.state].text">{{ s.label }}</span>
    </li>
  </ol>
</template>
