<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { CheckCircle2, Clock, Eye, RotateCcw, Search, Settings2, SlidersHorizontal, Users } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import StatCard from '../../../shared/components/ui/StatCard.vue'
import SegmentedTabs from '../../../shared/components/ui/SegmentedTabs.vue'
import BaseCard from '../../../shared/components/ui/BaseCard.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import DataTable from '../../../shared/components/ui/DataTable.vue'
import CertificatePreviewDialog from '../components/CertificatePreviewDialog.vue'
import CertificateSettingsModal from '../components/CertificateSettingsModal.vue'
import { certificateService } from '../services/certificateService'
import { findTemplate } from '../data/certificateTemplates'
import { formatIssued } from '../utils/period'
import { usePermission } from '../../settings/composables/usePermission'
import { usePagination } from '../../../shared/composables/usePagination'
import { useToast } from '../../../shared/composables/useToast'
import type { CertificateSettings, InternCertificate } from '../types'

const COLUMNS = [
  { key: 'name', label: 'Peserta' },
  { key: 'periodLabel', label: 'Periode' },
  { key: 'templateId', label: 'Template' },
  { key: 'signerName', label: 'Penandatangan' },
  { key: 'finished', label: 'Status' },
  { key: 'actions', label: 'Aksi' },
]

const { can } = usePermission()
const toast = useToast()
const canEdit = computed(() => can('certificate', 'edit'))

const items = ref<InternCertificate[]>([])
const defaults = ref<CertificateSettings>({ templateId: '', signerName: '', signerTitle: '' })
const loading = ref(true)
const tab = ref('finished')
const search = ref('')

const finished = computed(() => items.value.filter((i) => i.finished))
const ongoing = computed(() => items.value.filter((i) => !i.finished))

const tabs = computed(() => [
  { value: 'finished', label: 'Magang selesai', badge: finished.value.length },
  { value: 'ongoing', label: 'Masih berlangsung', badge: ongoing.value.length },
])

const current = computed(() => {
  const q = search.value.trim().toLowerCase()
  const list = tab.value === 'finished' ? finished.value : ongoing.value
  return q ? list.filter((c) => c.name.toLowerCase().includes(q) || c.nim.includes(q) || c.school.toLowerCase().includes(q)) : list
})
const tableRows = computed(() => current.value.map((c) => ({ ...c, id: c.nim })))
const { page, pageSize, total, paged, reset } = usePagination(tableRows, { pageSize: 10 })
watch([tab, search], reset)

// Settings modal: target = one intern, null = default for everyone
const showSettings = ref(false)
const target = ref<InternCertificate | null>(null)
const saving = ref(false)

const settingsInitial = computed<CertificateSettings>(() => {
  const t = target.value
  return t
    ? { templateId: t.templateId, signerName: t.signerName, signerTitle: t.signerTitle, signatureUrl: t.signatureUrl, stampUrl: t.stampUrl }
    : defaults.value
})
const settingsSample = computed(() => {
  const s = target.value ?? items.value[0]
  return {
    name: s?.name ?? 'Nama Peserta',
    school: s?.school ?? 'Asal Sekolah',
    code: s?.code ?? 'APG-INT-0000-XXXX-XXXX',
    periodLabel: s?.periodLabel ?? 'Bulan Tahun s.d Bulan Tahun',
  }
})
const settingsTitle = computed(() => (target.value ? `Atur sertifikat ${target.value.name}` : 'Atur default semua peserta'))

// Preview dialog
const showPreview = ref(false)
const previewing = ref<InternCertificate | null>(null)

async function load() {
  ;[items.value, defaults.value] = await Promise.all([certificateService.getAll(), certificateService.getDefaults()])
  loading.value = false
}

function openSettings(item: InternCertificate | null) {
  target.value = item
  showSettings.value = true
}

async function onSave(settings: CertificateSettings, applyAll: boolean) {
  saving.value = true
  try {
    if (target.value) {
      await certificateService.saveFor(target.value.nim, settings)
      toast.success(`Sertifikat ${target.value.name} diperbarui`)
    } else {
      await certificateService.saveDefaults(settings, applyAll)
      toast.success('Pengaturan default diperbarui')
    }
    showSettings.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function resetToDefault(item: InternCertificate) {
  await certificateService.resetFor(item.nim)
  await load()
  toast.info(`Sertifikat ${item.name} kembali memakai pengaturan default`)
}

function openPreview(item: InternCertificate) {
  previewing.value = item
  showPreview.value = true
}

onMounted(load)
</script>

<template>
  <PageHeader title="Sertifikat" subtitle="Sertifikat muncul otomatis di halaman peserta saat masa magang selesai" />

  <div class="mb-6 grid grid-cols-1 gap-4 min-[480px]:grid-cols-3">
    <StatCard title="Peserta aktif" :value="items.length" :icon="Users" tone="brand" />
    <StatCard title="Magang selesai" :value="finished.length" :icon="CheckCircle2" tone="success" />
    <StatCard title="Masih berlangsung" :value="ongoing.length" :icon="Clock" tone="warning" />
  </div>

  <BaseCard>
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <SegmentedTabs v-model="tab" :options="tabs" />
      <div class="flex flex-wrap items-center gap-2">
        <div class="relative">
          <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input v-model="search" class="input !h-10 !w-56 !pl-10" placeholder="Cari nama, NIM, sekolah..." />
        </div>
        <BaseButton v-if="canEdit" variant="secondary" size="sm" @click="openSettings(null)">
          <SlidersHorizontal class="h-4 w-4" /> Atur default
        </BaseButton>
      </div>
    </div>

    <DataTable
      :columns="COLUMNS"
      :rows="paged"
      :loading="loading"
      :empty-text="tab === 'finished' ? 'Belum ada peserta yang selesai magang' : 'Tidak ada peserta yang masih magang'"
    >
      <template #cell-name="{ row }">
        <div class="flex items-center gap-3">
          <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">{{ row.name.charAt(0).toUpperCase() }}</span>
          <div class="min-w-0">
            <p class="font-semibold text-slate-800">{{ row.name }}</p>
            <p class="text-xs text-slate-500">NIM {{ row.nim }} | {{ row.school }}</p>
          </div>
        </div>
      </template>

      <template #cell-periodLabel="{ row }"><span class="whitespace-nowrap text-sm text-slate-700">{{ row.periodLabel }}</span></template>

      <template #cell-templateId="{ row }">
        <span class="whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{{ findTemplate(row.templateId).name }}</span>
      </template>

      <template #cell-signerName="{ row }">
        <p class="text-sm font-medium text-slate-700">{{ row.signerName }}</p>
        <p class="text-xs text-slate-500">{{ row.signerTitle }}</p>
        <div class="mt-1 flex gap-1.5">
          <span class="rounded px-1.5 py-0.5 text-[10px] font-semibold" :class="row.signatureUrl ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'">TTD</span>
          <span class="rounded px-1.5 py-0.5 text-[10px] font-semibold" :class="row.stampUrl ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'">Cap</span>
        </div>
      </template>

      <template #cell-finished="{ row }">
        <span
          class="inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold"
          :class="row.finished ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'"
        >
          {{ row.finished ? 'Selesai' : 'Berlangsung' }}
        </span>
        <p class="mt-1 text-xs text-slate-500">{{ row.endDate ? formatIssued(row.endDate) : 'Periode belum diatur' }}</p>
      </template>

      <template #cell-actions="{ row }">
        <div class="flex flex-wrap gap-1.5">
          <BaseButton variant="secondary" size="sm" @click="openPreview(row)"><Eye class="h-4 w-4" /> Lihat</BaseButton>
          <BaseButton v-if="canEdit" variant="secondary" size="sm" @click="openSettings(row)"><Settings2 class="h-4 w-4" /> Atur</BaseButton>
          <BaseButton v-if="canEdit && row.customized" variant="ghost" size="sm" @click="resetToDefault(row)"><RotateCcw class="h-4 w-4" /> Default</BaseButton>
        </div>
      </template>
    </DataTable>

    <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-5" />
  </BaseCard>

  <CertificateSettingsModal
    v-model="showSettings"
    :title="settingsTitle"
    :initial="settingsInitial"
    :sample="settingsSample"
    :saving="saving"
    :show-apply-all="!target"
    @save="onSave"
  />

  <CertificatePreviewDialog v-model="showPreview" :data="previewing" />
</template>
