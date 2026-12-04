<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { BellRing, Link2, Send } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import DataTable from '../../../shared/components/ui/DataTable.vue'
import FilterChips from '../../../shared/components/ui/FilterChips.vue'
import RecipientPicker from '../components/RecipientPicker.vue'
import { notificationService } from '../services/notificationService'
import { usePermission } from '../../settings/composables/usePermission'
import { usePagination } from '../../../shared/composables/usePagination'
import { useToast } from '../../../shared/composables/useToast'
import { formatDateTime } from '../../../shared/utils/datetime'
import type { NotificationItem, NotificationType, Recipient } from '../types'

const TYPES: Record<NotificationType, { label: string; cls: string }> = {
  account: { label: 'Akun', cls: 'bg-emerald-50 text-emerald-700' },
  device: { label: 'Device', cls: 'bg-sky-50 text-sky-700' },
  leave: { label: 'Izin', cls: 'bg-amber-50 text-amber-700' },
  reminder: { label: 'Pengingat', cls: 'bg-violet-50 text-violet-700' },
  info: { label: 'Info', cls: 'bg-slate-100 text-slate-600' },
}
const FILTER_OPTIONS = [
  { value: 'all', label: 'Semua' },
  ...Object.entries(TYPES).map(([value, t]) => ({ value, label: t.label })),
]
const COLUMNS = [
  { key: 'type', label: 'Jenis' },
  { key: 'title', label: 'Notifikasi' },
  { key: 'recipients', label: 'Penerima' },
  { key: 'createdAt', label: 'Waktu' },
]
const MODES = [
  { value: 'all', label: 'Semua peserta' },
  { value: 'selected', label: 'Pilih peserta' },
] as const
const LINK_RX = /^(https?:\/\/\S+|\/\S*)$/i

const { can } = usePermission()
const toast = useToast()
const canCreate = computed(() => can('notification', 'create'))

const items = ref<NotificationItem[]>([])
const candidates = ref<Recipient[]>([])
const loading = ref(true)
const filter = ref('all')
const showForm = ref(false)

const form = reactive({ title: '', message: '', link: '', mode: 'all' as 'all' | 'selected', recipients: [] as string[] })
const errors = reactive({ title: '', message: '', link: '', recipients: '' })

const nameByNim = computed(() => new Map(candidates.value.map((c) => [c.nim, c.name])))
const namesOf = (nims: string[]) => nims.map((n) => nameByNim.value.get(n) ?? n)
const recipientCount = computed(() => (form.mode === 'all' ? candidates.value.length : form.recipients.length))

const filtered = computed(() => (filter.value === 'all' ? items.value : items.value.filter((i) => i.type === filter.value)))
const { page, pageSize, total, paged, reset: resetPage } = usePagination(filtered)
watch(filter, resetPage)

async function load() {
  ;[items.value, candidates.value] = await Promise.all([notificationService.getAll(), notificationService.getRecipients()])
  loading.value = false
}

function openForm() {
  Object.assign(form, { title: '', message: '', link: '', mode: 'all', recipients: [] })
  Object.assign(errors, { title: '', message: '', link: '', recipients: '' })
  showForm.value = true
}

function validate(): boolean {
  const link = form.link.trim()
  errors.title = form.title.trim() ? '' : 'Judul wajib diisi'
  errors.message = form.message.trim() ? '' : 'Isi pesan wajib diisi'
  errors.link = !link || LINK_RX.test(link) ? '' : 'Harus diawali https:// atau /'
  errors.recipients = form.mode === 'selected' && !form.recipients.length ? 'Pilih minimal satu peserta' : ''
  return !errors.title && !errors.message && !errors.link && !errors.recipients
}

async function sendInfo() {
  if (!validate()) return
  notificationService.add({
    type: 'info',
    title: form.title.trim(),
    message: form.message.trim(),
    link: form.link.trim() || undefined,
    recipients: form.mode === 'all' ? null : [...form.recipients],
  })
  showForm.value = false
  await load()
  toast.success(form.mode === 'all' ? 'Informasi dikirim ke semua peserta' : `Informasi dikirim ke ${form.recipients.length} peserta`)
}

async function sendReminder() {
  notificationService.add({
    type: 'reminder',
    title: 'Pengingat laporan',
    message: 'Jangan lupa mengisi laporan aktivitas sebelum absen pulang.',
  })
  await load()
  toast.success('Pengingat dikirim ke semua peserta')
}

onMounted(load)
</script>

<template>
  <PageHeader title="Notifikasi" subtitle="Notifikasi yang dikirim sistem ke peserta magang">
    <template v-if="canCreate" #actions>
      <div class="flex flex-wrap gap-2">
        <BaseButton variant="secondary" size="sm" @click="sendReminder"><BellRing class="h-4 w-4" /> Kirim pengingat laporan</BaseButton>
        <BaseButton size="sm" @click="openForm"><Send class="h-4 w-4" /> Kirim info</BaseButton>
      </div>
    </template>
  </PageHeader>

  <FilterChips v-model="filter" :options="FILTER_OPTIONS" class="mb-5" />

  <div class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-100 sm:p-5">
    <DataTable :columns="COLUMNS" :rows="paged" :loading="loading" empty-text="Belum ada notifikasi">
      <template #cell-type="{ row }">
        <span class="rounded-full px-2.5 py-1 text-xs font-semibold" :class="TYPES[row.type as NotificationType].cls">{{ TYPES[row.type as NotificationType].label }}</span>
      </template>

      <template #cell-title="{ row }">
        <p class="font-semibold text-slate-800">{{ row.title }}</p>
        <p class="mt-0.5 line-clamp-2 max-w-md text-sm text-slate-500">{{ row.message }}</p>
        <p v-if="row.link" class="mt-1 inline-flex max-w-md items-center gap-1 break-all text-xs font-medium text-brand-600">
          <Link2 class="h-3.5 w-3.5 shrink-0" /> {{ row.link }}
        </p>
      </template>

      <template #cell-recipients="{ row }">
        <span v-if="!row.recipients" class="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Semua peserta</span>
        <div v-else>
          <p class="text-sm font-medium text-slate-700">{{ row.recipients.length }} peserta</p>
          <p class="max-w-[14rem] truncate text-xs text-slate-500" :title="namesOf(row.recipients).join(', ')">{{ namesOf(row.recipients).join(', ') }}</p>
        </div>
      </template>

      <template #cell-createdAt="{ row }">
        <span class="whitespace-nowrap text-xs text-slate-500">{{ formatDateTime(row.createdAt, { year: true }) }}</span>
      </template>
    </DataTable>

    <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-5" />
  </div>

  <BaseModal v-model="showForm" title="Kirim informasi">
    <div class="space-y-5">
      <BaseInput v-model="form.title" label="Judul" :error="errors.title" />

      <div>
        <label class="field-label">Isi pesan</label>
        <textarea v-model="form.message" rows="4" class="input !py-3" :class="errors.message && 'input-error'" />
        <p v-if="errors.message" class="mt-1 text-xs text-rose-600">{{ errors.message }}</p>
      </div>

      <BaseInput v-model="form.link" label="Link (opsional)" placeholder="https://... atau /me/profile" :error="errors.link" />

      <div>
        <label class="field-label">Penerima</label>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="m in MODES"
            :key="m.value"
            type="button"
            class="rounded-xl px-3 py-2.5 text-sm font-semibold ring-1 transition"
            :class="form.mode === m.value ? 'bg-brand-50 text-brand-700 ring-2 ring-brand-500' : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50'"
            @click="form.mode = m.value"
          >
            {{ m.label }}
          </button>
        </div>
        <RecipientPicker v-if="form.mode === 'selected'" v-model="form.recipients" :candidates="candidates" class="mt-3" />
        <p v-if="errors.recipients" class="mt-1 text-xs text-rose-600">{{ errors.recipients }}</p>
      </div>

      <p class="text-xs text-slate-500">Akan dikirim ke {{ recipientCount }} peserta.</p>
    </div>

    <template #footer>
      <BaseButton variant="secondary" @click="showForm = false">Batal</BaseButton>
      <BaseButton @click="sendInfo">Kirim</BaseButton>
    </template>
  </BaseModal>
</template>
