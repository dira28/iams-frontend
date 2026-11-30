<script setup lang="ts">
import { computed, ref } from 'vue'
import { Copy, Check } from 'lucide-vue-next'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import { buildReportText, toLines } from '../utils/report'
import { formatDateLong } from '../../../shared/utils/format'

const props = defineProps({ report: { type: Object, required: true }, user: Object })

const copied = ref(false)

const sections = computed(() => {
  const r = props.report
  const activities = r.activities?.length ? r.activities : toLines(r.content)
  return [
    { title: 'A. HASIL KEGIATAN', items: activities },
    { title: 'B. KENDALA', items: toLines(r.obstacles) },
    { title: 'C. SOLUSI', items: toLines(r.solution) },
    { title: 'D. KEPEDULIAN LINGKUNGAN', items: r.environment ?? [] },
  ]
})

async function copy() {
  const text = buildReportText(props.report, props.user)
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}
</script>

<template>
  <div class="text-sm text-slate-700">
    <div class="rounded-xl bg-slate-50 p-3.5">
      <p class="font-semibold text-slate-800">Report {{ formatDateLong(report.date) }}</p>
      <p class="mt-0.5 text-xs text-slate-500">Nama : {{ user?.name ?? '-' }}</p>
      <p class="text-xs text-slate-500">Posisi : {{ user?.position ?? '-' }}</p>
    </div>

    <section v-for="s in sections" :key="s.title" class="mt-4">
      <h4 class="text-xs font-semibold tracking-wide text-slate-500">{{ s.title }}</h4>
      <ul v-if="s.items.length" class="mt-1.5 list-disc space-y-1 pl-5">
        <li v-for="(item, i) in s.items" :key="i">{{ item }}</li>
      </ul>
      <p v-else class="mt-1.5 text-slate-400">-</p>
    </section>

    <BaseButton variant="secondary" size="sm" class="mt-5" @click="copy">
      <component :is="copied ? Check : Copy" class="h-4 w-4" />
      {{ copied ? 'Tersalin' : 'Salin teks laporan' }}
    </BaseButton>
  </div>
</template>
