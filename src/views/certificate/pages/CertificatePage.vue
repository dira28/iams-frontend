<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { CheckCircle2, Clock, Eye, RotateCcw, Settings2, SlidersHorizontal, Users } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import StatCard from '../../../shared/components/ui/StatCard.vue'
import SegmentedTabs from '../../../shared/components/ui/SegmentedTabs.vue'
import EmptyState from '../../../shared/components/ui/EmptyState.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import CertificatePreviewDialog from '../components/CertificatePreviewDialog.vue'
import CertificateSettingsModal from '../components/CertificateSettingsModal.vue'
import { certificateService } from '../services/certificateService'
import { findTemplate } from '../data/certificateTemplates'
import { formatIssued } from '../utils/period'
import { usePermission } from '../../settings/composables/usePermission'
import { usePagination } from '../../../shared/composables/usePagination'
import { useToast } from '../../../shared/composables/useToast'
import type { CertificateSettings, InternCertificate } from '../types'

const { can } = usePermission()
const toast = useToast()
const canEdit = computed(() => can('certificate', 'edit'))

const items = ref<InternCertificate[]>([])
const defaults = ref<CertificateSettings>({ templateId: '', signerName: '', signerTitle: '' })
const loading = ref(true)
const tab = ref('finished')

const finished = computed(() => items.value.filter((i) => i.finished))
const ongoing = computed(() => items.value.filter((i) => !i.finished))

const tabs = computed(() => [
  { value: 'finished', label: 'Magang selesai', badge: finished.value.length },
  { value: 'ongoing', label: 'Masih berlangsung', badge: ongoing.value.length },
])

const finishedPager = usePagination(finished, { pageSize: 6 })
const ongoingPager = usePagination(ongoing, { pageSize: 6 })

// Settings modal: target = one intern, null = default for everyone
const showSettings = ref(false)
const target = ref<InternCertificate | null>(null)
const saving = ref(false)

const settingsInitial = computed<CertificateSettings>(() => {
  const t = target.value
  return t ? { templateId: t.templateId, signerName: t.signerName, signerTitle: t.signerTitle } : defaults.value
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

  <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
    <SegmentedTabs v-model="tab" :options="tabs" />
    <BaseButton v-if="canEdit" variant="secondary" size="sm" @click="openSettings(null)">
      <SlidersHorizontal class="h-4 w-4" /> Atur default
    </BaseButton>
  </div>

  <EmptyState v-if="loading" loading />

  <template v-else>
    <template v-for="group in [tab === 'finished' ? finishedPager : ongoingPager]" :key="tab">
      <EmptyState
        v-if="!group.total.value"
        :text="tab === 'finished' ? 'Belum ada peserta yang selesai magang' : 'Tidak ada peserta yang masih magang'"
      />

      <template v-else>
        <div class="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          <article v-for="c in group.paged.value" :key="c.nim" class="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-100 sm:p-5">
            <header class="flex items-start gap-3">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 font-bold text-brand-700">{{ c.name.charAt(0) }}</span>
              <div class="min-w-0 flex-1">
                <p class="truncate font-semibold text-slate-800">{{ c.name }}</p>
                <p class="truncate text-xs text-slate-500">NIM {{ c.nim }} | {{ c.school }}</p>
              </div>
              <span class="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{{ findTemplate(c.templateId).name }}</span>
            </header>

            <dl class="space-y-1.5 text-sm">
              <div class="flex justify-between gap-3"><dt class="text-slate-500">Periode</dt><dd class="text-right text-slate-700">{{ c.periodLabel }}</dd></div>
              <div class="flex justify-between gap-3">
                <dt class="text-slate-500">{{ c.finished ? 'Selesai' : 'Tampil di peserta' }}</dt>
                <dd class="text-right text-slate-700">{{ c.endDate ? formatIssued(c.endDate) : 'Periode belum diatur' }}</dd>
              </div>
              <div class="flex justify-between gap-3"><dt class="text-slate-500">Penandatangan</dt><dd class="text-right text-slate-700">{{ c.signerName }}</dd></div>
              <div class="flex justify-between gap-3"><dt class="text-slate-500">Kode</dt><dd class="break-all text-right font-mono text-xs font-semibold text-slate-800">{{ c.code }}</dd></div>
            </dl>

            <footer class="mt-auto flex flex-wrap gap-2">
              <BaseButton variant="secondary" size="sm" @click="openPreview(c)"><Eye class="h-4 w-4" /> Lihat</BaseButton>
              <BaseButton v-if="canEdit" variant="secondary" size="sm" @click="openSettings(c)"><Settings2 class="h-4 w-4" /> Atur</BaseButton>
              <BaseButton v-if="canEdit && c.customized" variant="ghost" size="sm" @click="resetToDefault(c)"><RotateCcw class="h-4 w-4" /> Pakai default</BaseButton>
            </footer>
          </article>
        </div>

        <BasePagination v-model:page="group.page.value" v-model:page-size="group.pageSize.value" :total="group.total.value" class="mt-5" />
      </template>
    </template>
  </template>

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
