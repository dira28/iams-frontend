<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { Paperclip, Send } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import BaseCard from '../../../shared/components/ui/BaseCard.vue'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import DataTable from '../../../shared/components/ui/DataTable.vue'
import StatusBadge from '../../../shared/components/ui/StatusBadge.vue'
import LeaveTypePicker from '../../leave/components/LeaveTypePicker.vue'
import LeaveTypeBadge from '../../leave/components/LeaveTypeBadge.vue'
import { leaveService } from '../../leave/services/leaveService'
import { usePagination } from '../../../shared/composables/usePagination'
import { formatDate } from '../../../shared/utils/format'

const COLUMNS = [
  { key: 'type', label: 'Jenis' },
  { key: 'period', label: 'Tanggal' },
  { key: 'note', label: 'Keterangan' },
  { key: 'status', label: 'Status' },
]

const leaves = ref([])
const loading = ref(true)
const saving = ref(false)
const success = ref('')

const emptyForm = () => ({ type: 'Sakit', startDate: '', endDate: '', note: '', fileName: '' })
const form = reactive(emptyForm())
const errors = reactive({ startDate: '', endDate: '', note: '' })

const rows = computed(() =>
  leaves.value.map((l) => ({
    ...l,
    period: l.endDate === l.startDate ? formatDate(l.startDate) : `${formatDate(l.startDate)} - ${formatDate(l.endDate)}`,
  })),
)
const { page, pageSize, total, paged } = usePagination(rows, { pageSize: 5 })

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
  loading.value = false
}

async function submit() {
  success.value = ''
  if (!validate()) return
  saving.value = true
  await leaveService.create({ ...form })
  saving.value = false
  Object.assign(form, emptyForm())
  success.value = 'Pengajuan terkirim, menunggu persetujuan.'
  await load()
}

onMounted(load)
</script>

<template>
  <PageHeader title="Pengajuan Izin" subtitle="Ajukan sakit, izin, cuti, atau keperluan lainnya" />

  <div class="grid gap-6 xl:grid-cols-5">
    <BaseCard title="Ajukan Izin" class="xl:col-span-2">
      <form class="space-y-5" @submit.prevent="submit">
        <p v-if="success" class="rounded-xl bg-emerald-50 px-3.5 py-3 text-sm text-emerald-700">{{ success }}</p>

        <div>
          <label class="field-label">Jenis izin</label>
          <LeaveTypePicker v-model="form.type" />
        </div>

        <div class="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2">
          <BaseInput v-model="form.startDate" label="Tanggal mulai" type="date" :error="errors.startDate" />
          <BaseInput v-model="form.endDate" label="Tanggal selesai" type="date" :error="errors.endDate" />
        </div>

        <div>
          <label class="field-label">Keterangan</label>
          <textarea v-model="form.note" rows="3" class="input !py-3" :class="errors.note && 'input-error'" placeholder="Contoh: demam dan perlu istirahat" />
          <p v-if="errors.note" class="mt-1 text-xs text-rose-600">{{ errors.note }}</p>
        </div>

        <div>
          <label class="field-label">Lampiran (jika ada)</label>
          <label class="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3.5 text-sm text-slate-500 hover:bg-slate-50">
            <Paperclip class="h-4 w-4 shrink-0" />
            <span class="truncate">{{ form.fileName || 'Pilih file (PDF atau gambar)' }}</span>
            <input type="file" accept=".pdf,image/*" class="hidden" @change="onFile" />
          </label>
        </div>

        <BaseButton type="submit" block :loading="saving"><Send class="h-4 w-4" /> Kirim Pengajuan</BaseButton>
      </form>
    </BaseCard>

    <BaseCard title="Riwayat Pengajuan" class="xl:col-span-3">
      <DataTable :columns="COLUMNS" :rows="paged" :loading="loading" empty-text="Belum ada pengajuan">
        <template #cell-type="{ value }"><LeaveTypeBadge :type="value" /></template>
        <template #cell-note="{ value }"><span class="block max-w-[14rem] truncate">{{ value }}</span></template>
        <template #cell-status="{ value }"><StatusBadge :status="value" /></template>
      </DataTable>

      <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-5" />
    </BaseCard>
  </div>
</template>
