<script setup lang="ts">
import { Smartphone, Monitor } from 'lucide-vue-next'
import { useLayoutMode } from '../composables/useLayoutMode'

const { mode, setMode } = useLayoutMode()
const options = [
  { key: 'mobile', label: 'Mobile', icon: Smartphone },
  { key: 'desktop', label: 'Desktop', icon: Monitor },
]
</script>

<template>
  <div class="inline-flex rounded-full bg-white/95 p-1 shadow-card ring-1 ring-slate-200" role="group" aria-label="Pilih tampilan">
    <button
      v-for="o in options"
      :key="o.key"
      type="button"
      class="flex min-h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition"
      :class="mode === o.key ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'"
      :aria-pressed="mode === o.key"
      @click="setMode(o.key)"
    >
      <component :is="o.icon" class="h-3.5 w-3.5" />
      <span class="hidden min-[400px]:inline">{{ o.label }}</span>
    </button>
  </div>
</template>
