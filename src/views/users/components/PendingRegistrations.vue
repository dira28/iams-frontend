<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Check, X, GraduationCap, MapPin, Phone, CalendarDays } from 'lucide-vue-next'
import BaseCard from '../../../shared/components/ui/BaseCard.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import ReasonModal from '../../../shared/components/ui/ReasonModal.vue'
import StatusBadge from '../../../shared/components/ui/StatusBadge.vue'
import { registrationService } from '../services/registrationService'
import { usePermission } from '../../settings/composables/usePermission'
import { usePagination } from '../../../shared/composables/usePagination'
import { useToast } from '../../../shared/composables/useToast'
import { formatDateTime } from '../../../shared/utils/datetime'

const { can } = usePermission()
const toast = useToast()
const canEdit = computed(() => can('users', 'edit'))

const items = ref([])
const loaded = ref(false)
const busy = ref(false)
const rejecting = ref(null)
const showReject = ref(false)

const { page, pageSize, total, paged } = usePagination(items, { pageSize: 5 })

async function load() {
  items.value = await registrationService.getPending()
  loaded.value = true
}

async function approve(item) {
  busy.value = true
  await registrationService.approve(item.username)
  await load()
  busy.value = false
  toast.decision(true, `Akun ${item.name}`)
}

function askReject(item) {
  rejecting.value = item
  showReject.value = true
}

async function confirmReject(reason) {
  const { username, name } = rejecting.value
  busy.value = true
  await registrationService.reject(username, reason)
  showReject.value = false
  await load()
  busy.value = false
  toast.decision(false, `Pendaftaran ${name}`)
}

onMounted(load)
</script>

<template>
  <BaseCard v-if="loaded && total" :title="`Pendaftaran Baru (${total})`" class="mb-6">
    <div class="grid gap-3 md:grid-cols-2">
      <article v-for="r in paged" :key="r.username" class="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4">
        <header class="flex items-center gap-3">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">
            {{ r.name.charAt(0).toUpperCase() }}
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate font-semibold text-slate-800">{{ r.name }}</p>
            <p class="truncate text-xs text-slate-500">NIM {{ r.nim }} | @{{ r.username }}</p>
          </div>
          <StatusBadge :status="r.status" />
        </header>

        <dl class="grid gap-1.5 text-sm text-slate-600">
          <div class="flex items-center gap-2"><GraduationCap class="h-4 w-4 shrink-0 text-slate-400" /> {{ r.school }}</div>
          <div class="flex items-center gap-2"><MapPin class="h-4 w-4 shrink-0 text-slate-400" /> {{ r.branch }} - {{ r.position }}</div>
          <div class="flex items-center gap-2"><Phone class="h-4 w-4 shrink-0 text-slate-400" /> {{ r.phone ?? '-' }}</div>
          <div class="flex items-center gap-2"><CalendarDays class="h-4 w-4 shrink-0 text-slate-400" /> {{ r.period }}</div>
        </dl>

        <p class="text-xs text-slate-400">Mendaftar {{ r.registeredAt ? formatDateTime(r.registeredAt) : '-' }}</p>

        <footer v-if="canEdit" class="flex gap-2">
          <button class="btn btn-primary btn-sm flex-1" :disabled="busy" @click="approve(r)"><Check class="h-4 w-4" /> Setujui</button>
          <button class="btn btn-danger btn-sm flex-1" :disabled="busy" @click="askReject(r)"><X class="h-4 w-4" /> Tolak</button>
        </footer>
      </article>
    </div>

    <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-5" />
  </BaseCard>

  <ReasonModal v-model="showReject" title="Tolak pendaftaran" label="Alasan penolakan" :loading="busy" @confirm="confirmReject" />
</template>
