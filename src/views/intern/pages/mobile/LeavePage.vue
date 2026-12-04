<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { Paperclip, Send } from 'lucide-vue-next'
import InternHero from '../../components/InternHero.vue'
import LeaveTypePicker from '../../../leave/components/LeaveTypePicker.vue'
import LeaveTypeBadge from '../../../leave/components/LeaveTypeBadge.vue'
import BaseInput from '../../../../shared/components/ui/BaseInput.vue'
import BaseButton from '../../../../shared/components/ui/BaseButton.vue'
import BasePagination from '../../../../shared/components/ui/BasePagination.vue'
import EmptyState from '../../../../shared/components/ui/EmptyState.vue'
import StatusBadge from '../../../../shared/components/ui/StatusBadge.vue'
import { leaveService } from '../../../leave/services/leaveService'
import LeaveQuotaCard from '../../../leave/components/LeaveQuotaCard.vue'
import { usePagination } from '../../../../shared/composables/usePagination'
import { formatDate } from '../../../../shared/utils/format'

const leaves = ref([])
const quota = ref<any>(null)
const saving = ref(false)
const success = ref('')

const emptyForm = () => ({ type: 'Sakit', startDate: '', endDate: '', note: '', fileName: '' })
const form = reactive(emptyForm())
const errors = reactive({ startDate: '', endDate: '', note: '', quota: '' })

const { page, pageSize, total, paged } = usePagination(leaves, { pageSize: 5 })

const period = (l) =>
  l.endDate === l.startDate ? formatDate(l.startDate) : `${formatDate(l.startDate)} - ${formatDate(l.endDate)}`

function onFile(e) {
  form.fileName = e.target.files?.[0]?.name ?? ''
}

function validate() {
  errors.startDate = form.startDate ? '' : 'Tanggal mulai wajib diisi'
  errors.endDate = !form.endDate
    ? 'Tanggal selesai wajib diisi'
    : form.endDate < form.startDate
      ? 'Tidak boleh sebelum tanggal mulai'
      : ''
  errors.note = form.note.trim() ? '' : 'Keterangan wajib diisi'
  return !errors.startDate && !errors.endDate && !errors.note
}

async function load() {
  leaves.value = await leaveService.getAll()
  quota.value = await leaveService.getQuota()
}

async function submit() {
  success.value = ''
  errors.quota = ''
  if (!validate()) return
  saving.value = true
  try {
    await leaveService.create({ ...form })
  } catch (e) {
    errors.quota = e instanceof Error ? e.message : 'Gagal mengirim pengajuan'
    saving.value = false
    return
  }
  saving.value = false
  Object.assign(form, emptyForm())
  success.value = 'Pengajuan terkirim, menunggu persetujuan.'
  await load()
}

onMounted(load)
</script>

<template>
  <InternHero title="Pengajuan Izin" subtitle="Sakit, izin, atau cuti" />

  <div class="px-4 pb-6">
    <form class="m-card relative -mt-5 space-y-5 p-4" @submit.prevent="submit">
      <LeaveQuotaCard v-if="quota" :quota="quota" />
      <p v-if="success" class="rounded-xl bg-emerald-50 px-3.5 py-3 text-sm text-emerald-700">{{ success }}</p>

      <div>
        <label class="field-label">Jenis izin</label>
        <LeaveTypePicker v-model="form.type" />
      </div>

      <div class="grid grid-cols-2 gap-3">
        <BaseInput v-model="form.startDate" label="Mulai" type="date" :error="errors.startDate" />
        <BaseInput v-model="form.endDate" label="Selesai" type="date" :error="errors.endDate" />
      </div>

      <div>
        <label class="field-label">Keterangan</label>
        <textarea v-model="form.note" rows="3" class="input !py-3" :class="errors.note && 'input-error'" placeholder="Contoh: demam dan perlu istirahat" />
        <p v-if="errors.note" class="mt-1 text-xs text-rose-600">{{ errors.note }}</p>
      </div>

      <div>
        <label class="field-label">Lampiran (jika ada)</label>
        <label class="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3.5 text-sm text-slate-500">
          <Paperclip class="h-4 w-4 shrink-0" />
          <span class="truncate">{{ form.fileName || 'Pilih file (PDF atau gambar)' }}</span>
          <input type="file" accept=".pdf,image/*" class="hidden" @change="onFile" />
        </label>
      </div>

      <p v-if="errors.quota" class="rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">{{ errors.quota }}</p>

      <BaseButton type="submit" block :loading="saving"><Send class="h-4 w-4" /> Kirim Pengajuan</BaseButton>
    </form>

    <h2 class="mb-3 mt-7 text-sm font-semibold text-slate-800">Riwayat pengajuan</h2>
    <EmptyState v-if="!total" text="Belum ada pengajuan" />

    <template v-else>
      <ul class="space-y-2.5">
        <li v-for="l in paged" :key="l.id" class="m-card flex items-center justify-between gap-3 p-3.5">
          <div class="min-w-0 space-y-1">
            <LeaveTypeBadge :type="l.type" />
            <p class="text-xs text-slate-500">{{ period(l) }}</p>
            <p class="truncate text-xs text-slate-400">{{ l.note }}</p>
          </div>
          <StatusBadge :status="l.status" />
        </li>
      </ul>

      <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-5" />
    </template>
  </div>
</template>
