<script setup lang="ts">
import type { PropType } from 'vue'
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps({
  total: { type: Number, required: true },
  options: { type: Array as PropType<any[]>, default: () => [5, 10, 15, 20, 50, 100] },
})
const page = defineModel('page', { type: Number, default: 1 })
const pageSize = defineModel('pageSize', { type: Number, default: 10 })

const btn =
  'flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40'

const pageCount = computed(() => Math.max(1, Math.ceil(props.total / pageSize.value)))
const from = computed(() => (props.total ? (page.value - 1) * pageSize.value + 1 : 0))
const to = computed(() => Math.min(page.value * pageSize.value, props.total))

const pages = computed(() => {
  const last = pageCount.value
  const visible = [...new Set([1, last, page.value - 1, page.value, page.value + 1])]
    .filter((p) => p >= 1 && p <= last)
    .sort((a, b) => a - b)
  return visible.flatMap((p, i) => (i && p - visible[i - 1] > 1 ? ['...', p] : [p]))
})

const go = (n) => (page.value = Math.min(Math.max(n, 1), pageCount.value))
</script>

<template>
  <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
      <span>
        Menampilkan <b class="text-slate-700">{{ from }}-{{ to }}</b> dari <b class="text-slate-700">{{ total }}</b>
      </span>
      <label class="flex items-center gap-2">
        Per halaman
        <select v-model.number="pageSize" class="input !min-h-9 !w-auto !py-1 text-sm">
          <option v-for="o in options" :key="o" :value="o">{{ o }}</option>
        </select>
      </label>
    </div>

    <nav v-if="pageCount > 1" class="flex flex-wrap items-center gap-1" aria-label="Pagination">
      <button type="button" :class="[btn, 'text-slate-600 hover:bg-slate-100']" :disabled="page === 1" aria-label="Sebelumnya" @click="go(page - 1)">
        <ChevronLeft class="h-4 w-4" />
      </button>

      <template v-for="(p, i) in pages" :key="i">
        <span v-if="p === '...'" class="px-1 text-slate-400">...</span>
        <button
          v-else
          type="button"
          :class="[btn, p === page ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100']"
          :aria-current="p === page ? 'page' : undefined"
          @click="go(p)"
        >
          {{ p }}
        </button>
      </template>

      <button type="button" :class="[btn, 'text-slate-600 hover:bg-slate-100']" :disabled="page === pageCount" aria-label="Berikutnya" @click="go(page + 1)">
        <ChevronRight class="h-4 w-4" />
      </button>
    </nav>
  </div>
</template>
