<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search } from 'lucide-vue-next'
import type { Recipient } from '../types'

const props = defineProps<{ candidates: Recipient[] }>()
const model = defineModel<string[]>({ default: () => [] })

const search = ref('')

const visible = computed(() => {
  const q = search.value.trim().toLowerCase()
  return props.candidates.filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.nim.includes(q) || c.school.toLowerCase().includes(q),
  )
})
const allChecked = computed(() => visible.value.length > 0 && visible.value.every((c) => model.value.includes(c.nim)))

function toggle(nim: string) {
  model.value = model.value.includes(nim) ? model.value.filter((n) => n !== nim) : [...model.value, nim]
}

function toggleAll() {
  const ids = visible.value.map((c) => c.nim)
  model.value = allChecked.value ? model.value.filter((n) => !ids.includes(n)) : [...new Set([...model.value, ...ids])]
}
</script>

<template>
  <div class="overflow-hidden rounded-xl ring-1 ring-slate-200">
    <div class="flex items-center gap-3 border-b border-slate-100 bg-slate-50 p-2.5">
      <div class="relative flex-1">
        <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input v-model="search" class="input !h-9 !pl-9 !text-sm" placeholder="Cari nama, NIM, atau sekolah..." />
      </div>
      <span class="shrink-0 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">{{ model.length }} dipilih</span>
    </div>

    <label class="flex cursor-pointer items-center gap-3 border-b border-slate-100 px-3.5 py-2.5 text-sm font-medium text-slate-600">
      <input type="checkbox" class="h-4 w-4 rounded border-slate-300" :checked="allChecked" :disabled="!visible.length" @change="toggleAll" />
      Pilih semua yang tampil ({{ visible.length }})
    </label>

    <ul class="max-h-64 divide-y divide-slate-50 overflow-y-auto">
      <li v-for="c in visible" :key="c.nim">
        <label class="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 transition hover:bg-slate-50">
          <input type="checkbox" class="h-4 w-4 rounded border-slate-300" :checked="model.includes(c.nim)" @change="toggle(c.nim)" />
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">{{ c.name.charAt(0).toUpperCase() }}</span>
          <span class="min-w-0">
            <span class="block truncate text-sm font-semibold text-slate-800">{{ c.name }}</span>
            <span class="block truncate text-xs text-slate-500">NIM {{ c.nim }} | {{ c.school }}</span>
          </span>
        </label>
      </li>
      <li v-if="!visible.length" class="px-4 py-8 text-center text-sm text-slate-400">Tidak ada peserta yang cocok</li>
    </ul>
  </div>
</template>
