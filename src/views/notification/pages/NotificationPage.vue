<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Send, BellRing } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import FilterChips from '../../../shared/components/ui/FilterChips.vue'
import EmptyState from '../../../shared/components/ui/EmptyState.vue'
import { notificationService } from '../services/notificationService'
import { usePermission } from '../../settings/composables/usePermission'
import { usePagination } from '../../../shared/composables/usePagination'
import { formatDateTime } from '../../../shared/utils/datetime'

const TYPES = {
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

const { can } = usePermission()
const canCreate = computed(() => can('notification', 'create'))

const items = ref([])
const loading = ref(true)
const filter = ref('all')
const showForm = ref(false)
const form = reactive({ title: '', message: '' })
const errors = reactive({ title: '', message: '' })

const filtered = computed(() => (filter.value === 'all' ? items.value : items.value.filter((i) => i.type === filter.value)))
const { page, pageSize, total, paged, reset: resetPage } = usePagination(filtered)
watch(filter, resetPage)

async function load() {
  items.value = await notificationService.getAll()
  loading.value = false
}

function openForm() {
  Object.assign(form, { title: '', message: '' })
  Object.assign(errors, { title: '', message: '' })
  showForm.value = true
}

async function sendInfo() {
  errors.title = form.title.trim() ? '' : 'Judul wajib diisi'
  errors.message = form.message.trim() ? '' : 'Isi pesan wajib diisi'
  if (errors.title || errors.message) return
  notificationService.add({ type: 'info', title: form.title.trim(), message: form.message.trim() })
  showForm.value = false
  await load()
}

async function sendReminder() {
  notificationService.add({
    type: 'reminder',
    title: 'Pengingat laporan',
    message: 'Jangan lupa mengisi laporan aktivitas sebelum absen pulang.',
  })
  await load()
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

  <EmptyState v-if="loading || !total" :loading="loading" text="Belum ada notifikasi" />

  <template v-else>
    <ul class="space-y-3">
      <li v-for="n in paged" :key="n.id" class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-100 sm:p-5">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span class="rounded-full px-2.5 py-1 text-xs font-semibold" :class="TYPES[n.type].cls">{{ TYPES[n.type].label }}</span>
          <p class="font-semibold text-slate-800">{{ n.title }}</p>
          <span class="text-xs text-slate-400 sm:ml-auto">{{ formatDateTime(n.createdAt, { year: true }) }}</span>
        </div>
        <p class="mt-2 text-sm text-slate-600">{{ n.message }}</p>
      </li>
    </ul>

    <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-5" />
  </template>

  <BaseModal v-model="showForm" title="Kirim informasi">
    <div class="space-y-4">
      <BaseInput v-model="form.title" label="Judul" :error="errors.title" />
      <div>
        <label class="field-label">Isi pesan</label>
        <textarea v-model="form.message" rows="4" class="input !py-3" :class="errors.message && 'input-error'" />
        <p v-if="errors.message" class="mt-1 text-xs text-rose-600">{{ errors.message }}</p>
      </div>
      <p class="text-xs text-slate-500">Dikirim ke semua peserta magang.</p>
    </div>
    <template #footer>
      <BaseButton variant="secondary" @click="showForm = false">Batal</BaseButton>
      <BaseButton @click="sendInfo">Kirim</BaseButton>
    </template>
  </BaseModal>
</template>
