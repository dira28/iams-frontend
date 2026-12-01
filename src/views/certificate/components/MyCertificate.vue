<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Award, Copy, Maximize2 } from 'lucide-vue-next'
import CertificateView from './CertificateView.vue'
import CertificatePreviewDialog from './CertificatePreviewDialog.vue'
import { certificateService } from '../services/certificateService'
import { formatIssued } from '../utils/period'
import { useToast } from '../../../shared/composables/useToast'
import type { InternCertificate } from '../types'

const toast = useToast()

const certificate = ref<InternCertificate | null>(null)
const loading = ref(true)
const showFull = ref(false)

async function copyCode() {
  if (!certificate.value) return
  try {
    await navigator.clipboard.writeText(certificate.value.code)
    toast.success('Kode sertifikat tersalin')
  } catch {
    toast.danger('Gagal menyalin kode')
  }
}

onMounted(async () => {
  certificate.value = await certificateService.getMine()
  loading.value = false
})
</script>

<template>
  <div>
    <p v-if="loading" class="rounded-2xl bg-white px-6 py-12 text-center text-sm text-slate-400 shadow-card ring-1 ring-slate-100">Memuat...</p>

    <div v-else-if="!certificate || !certificate.finished" class="rounded-2xl bg-white px-6 py-12 text-center shadow-card ring-1 ring-slate-100">
      <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Award class="h-8 w-8" />
      </span>
      <h2 class="mt-4 text-lg font-bold text-slate-800">Sertifikat belum tersedia</h2>
      <p class="mx-auto mt-2 max-w-md text-sm text-slate-500">
        Sertifikat akan muncul di sini secara otomatis setelah masa magang selesai.
      </p>
      <p v-if="certificate?.endDate" class="mt-4 inline-block rounded-full bg-slate-100 px-4 py-1.5 text-xs font-semibold text-slate-600">
        Masa magang selesai: {{ formatIssued(certificate.endDate) }}
      </p>
    </div>

    <div v-else class="space-y-4">
      <div class="overflow-hidden rounded-2xl bg-white p-2 shadow-card ring-1 ring-slate-100">
        <CertificateView :data="certificate" class="rounded-xl" />
      </div>

      <div class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-100 sm:p-5">
        <dl class="grid gap-4 text-sm sm:grid-cols-2">
          <div><dt class="text-xs text-slate-500">Nama</dt><dd class="mt-0.5 font-medium text-slate-800">{{ certificate.name }}</dd></div>
          <div><dt class="text-xs text-slate-500">Asal sekolah</dt><dd class="mt-0.5 font-medium text-slate-800">{{ certificate.school }}</dd></div>
          <div><dt class="text-xs text-slate-500">Periode magang</dt><dd class="mt-0.5 font-medium text-slate-800">{{ certificate.periodLabel }}</dd></div>
          <div v-if="certificate.endDate"><dt class="text-xs text-slate-500">Selesai</dt><dd class="mt-0.5 font-medium text-slate-800">{{ formatIssued(certificate.endDate) }}</dd></div>
          <div class="sm:col-span-2">
            <dt class="text-xs text-slate-500">Nomor sertifikat</dt>
            <dd class="mt-0.5 break-all font-mono text-sm font-semibold text-slate-800">{{ certificate.code }}</dd>
          </div>
        </dl>

        <div class="mt-4 flex flex-wrap gap-2">
          <button type="button" class="btn btn-secondary btn-sm" @click="copyCode"><Copy class="h-4 w-4" /> Salin kode</button>
          <button type="button" class="btn btn-secondary btn-sm" @click="showFull = true"><Maximize2 class="h-4 w-4" /> Layar penuh</button>
        </div>
      </div>
    </div>

    <CertificatePreviewDialog v-model="showFull" :data="certificate" />
  </div>
</template>
