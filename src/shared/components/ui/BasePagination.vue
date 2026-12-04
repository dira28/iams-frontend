<script setup lang="ts">
import { computed, watch } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps({
  page: { type: Number, default: 1 },
  pageSize: { type: Number, default: 10 },
  total: { type: Number, default: 0 },
  pageSizes: { type: Array, default: () => [5, 10, 15, 20, 50, 100] },
})
const emit = defineEmits(['update:page', 'update:pageSize'])

const pageCount = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))
const from = computed(() => (props.total ? (props.page - 1) * props.pageSize + 1 : 0))
const to = computed(() => Math.min(props.total, props.page * props.pageSize))

// Contoh: 1 ... 4 5 6 ... 10 (angka pertama, terakhir, dan sekitar halaman aktif)
const pages = computed(() => {
  const last = pageCount.value
  const wanted = [1, last, props.page - 1, props.page, props.page + 1].filter((n) => n >= 1 && n <= last)
  const sorted = [...new Set(wanted)].sort((a, b) => a - b)
  const out: Array<number | string> = []
  sorted.forEach((n, i) => {
    if (i && n - sorted[i - 1] > 1) out.push(`gap-${n}`)
    out.push(n)
  })
  return out
})

const go = (n) => {
  const next = Math.min(pageCount.value, Math.max(1, n))
  if (next !== props.page) emit('update:page', next)
}

function changeSize(e) {
  emit('update:pageSize', Number(e.target.value))
  emit('update:page', 1)
}

// Data berkurang sehingga halaman aktif tidak ada lagi
watch(pageCount, (n) => {
  if (props.page > n) emit('update:page', n)
})

const BTN = 'flex shrink-0 items-center justify-center rounded-xl text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40'
const BTN_IDLE = 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
</script>

<template>
  <!-- Container query (@xl = lebar wadah 36rem): mengikuti lebar kartu, bukan lebar jendela browser -->
  <nav class="@container w-full" aria-label="Paginasi">
    <div class="flex flex-col gap-3 text-sm text-slate-500 @xl:flex-row @xl:items-center @xl:justify-between">
      <!-- Info dan jumlah per halaman -->
      <div class="flex min-w-0 items-center justify-between gap-3 @xl:justify-start @xl:gap-4">
        <p class="min-w-0 whitespace-nowrap">
          Menampilkan <b class="text-slate-800">{{ from }}-{{ to }}</b> dari <b class="text-slate-800">{{ total }}</b>
        </p>
        <label class="flex shrink-0 items-center gap-2">
          <span class="hidden @xl:inline">Per halaman</span>
          <select
            :value="pageSize"
            class="input !min-h-9 !w-auto !py-1 !pl-3 !pr-8 !text-sm"
            aria-label="Jumlah item per halaman"
            @change="changeSize"
          >
            <option v-for="s in pageSizes" :key="String(s)" :value="s">{{ s }}</option>
          </select>
        </label>
      </div>

      <!-- Kontrol halaman -->
      <div v-if="pageCount > 1" class="flex w-full items-center justify-between gap-2 @xl:w-auto @xl:justify-center @xl:gap-1.5">
        <button
          type="button"
          class="h-11 w-11 @xl:h-10 @xl:w-10"
          :class="[BTN, BTN_IDLE]"
          :disabled="page <= 1"
          aria-label="Halaman sebelumnya"
          @click="go(page - 1)"
        >
          <ChevronLeft class="h-5 w-5" />
        </button>

        <!-- Wadah sempit: indikator ringkas -->
        <span class="flex-1 text-center font-medium text-slate-700 @xl:hidden">Hal {{ page }} / {{ pageCount }}</span>

        <!-- Wadah lebar: tombol angka -->
        <div class="hidden items-center gap-1.5 @xl:flex">
          <template v-for="p in pages" :key="p">
            <span v-if="typeof p === 'string'" class="w-6 text-center text-slate-400">&hellip;</span>
            <button
              v-else
              type="button"
              class="h-10 min-w-10 px-2"
              :class="[BTN, p === page ? 'bg-brand-600 text-white shadow-sm' : BTN_IDLE]"
              :aria-current="p === page ? 'page' : undefined"
              @click="go(p)"
            >
              {{ p }}
            </button>
          </template>
        </div>

        <button
          type="button"
          class="h-11 w-11 @xl:h-10 @xl:w-10"
          :class="[BTN, BTN_IDLE]"
          :disabled="page >= pageCount"
          aria-label="Halaman berikutnya"
          @click="go(page + 1)"
        >
          <ChevronRight class="h-5 w-5" />
        </button>
      </div>
    </div>
  </nav>
</template>
