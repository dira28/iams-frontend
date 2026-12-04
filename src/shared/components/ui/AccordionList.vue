<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Component, PropType } from 'vue'
import { ChevronDown } from 'lucide-vue-next'

// items: [{ key, title, summary?, icon?, tone?, badge?, badgeTone? }]
// Isi tiap bagian lewat slot bernama "item-<key>"
type Item = {
  key: string
  title: string
  summary?: string
  icon?: Component
  tone?: string
  badge?: string
  badgeTone?: string
}

defineProps({ items: { type: Array as PropType<Item[]>, required: true } })

// Hanya satu bagian yang terbuka; kosong = semua tertutup
const open = defineModel<string>({ default: '' })

// Isi bagian baru dibuat saat pertama kali dibuka, lalu dipertahankan
const seen = ref<string[]>([])
watch(
  open,
  (key) => {
    if (key && !seen.value.includes(key)) seen.value.push(key)
  },
  { immediate: true },
)

const toggle = (key: string) => (open.value = open.value === key ? '' : key)
</script>

<template>
  <ul class="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-100">
    <li v-for="it in items" :key="it.key">
      <h3>
        <button
          :id="`acc-btn-${it.key}`"
          type="button"
          class="flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-slate-50/70 sm:px-5"
          :class="open === it.key && 'bg-slate-50/60'"
          :aria-expanded="open === it.key"
          :aria-controls="`acc-panel-${it.key}`"
          @click="toggle(it.key)"
        >
          <span
            v-if="it.icon"
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            :class="it.tone ?? 'bg-brand-50 text-brand-600'"
          >
            <component :is="it.icon" class="h-5 w-5" />
          </span>

          <span class="min-w-0 flex-1">
            <span class="block text-sm font-semibold text-slate-800">{{ it.title }}</span>
            <span v-if="it.summary" class="block truncate text-xs text-slate-500">{{ it.summary }}</span>
          </span>

          <span v-if="it.badge" class="badge shrink-0" :class="it.badgeTone ?? 'badge-info'">{{ it.badge }}</span>
          <ChevronDown
            class="h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 motion-reduce:transition-none"
            :class="open === it.key && 'rotate-180'"
          />
        </button>
      </h3>

      <!-- Tinggi panel dianimasikan lewat grid-template-rows (0fr -> 1fr) -->
      <div
        :id="`acc-panel-${it.key}`"
        role="region"
        :aria-labelledby="`acc-btn-${it.key}`"
        class="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
        :class="open === it.key ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
        v-bind="open === it.key ? {} : { inert: '' }"
      >
        <div class="min-h-0 overflow-hidden">
          <div class="border-t border-slate-100 bg-slate-50/50 p-4 sm:p-5">
            <slot v-if="seen.includes(it.key)" :name="`item-${it.key}`" />
          </div>
        </div>
      </div>
    </li>
  </ul>
</template>
