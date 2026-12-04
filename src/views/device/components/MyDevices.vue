<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { Smartphone, Monitor } from 'lucide-vue-next'
import BaseCard from '../../../shared/components/ui/BaseCard.vue'
import StatusBadge from '../../../shared/components/ui/StatusBadge.vue'
import { useDevice } from '../composables/useDevice'
import { formatDateTime } from '../../../shared/utils/datetime'

// variant: 'desktop' (di bawah konten halaman) | 'mobile' (diberi padding sendiri)
// bare: tanpa kartu pembungkus, untuk dipasang di dalam panel lain (mis. accordion Profil)
defineProps({ variant: { type: String, default: 'desktop' }, bare: Boolean })

const { myDevices, loaded, maxDevices, used, limitReached, thisDeviceId, refresh } = useDevice()

const iconFor = (os) => (/Android|iOS/.test(os) ? Smartphone : Monitor)
const usedPct = computed(() => Math.min(100, Math.round((used.value / maxDevices.value) * 100)))

onMounted(refresh)
</script>

<template>
  <div :class="bare ? '' : variant === 'mobile' ? 'px-4 pb-6' : 'mt-6'">
    <component :is="bare ? 'div' : BaseCard" v-bind="bare ? {} : { title: 'Perangkat Saya' }">
      <div class="mb-4">
        <div class="flex items-center justify-between text-sm">
          <span class="text-slate-600">Perangkat terdaftar</span>
          <span class="font-semibold text-slate-800">{{ used }} dari {{ maxDevices }}</span>
        </div>
        <div class="mt-2 h-2 overflow-hidden rounded-full" :class="bare ? 'bg-slate-200' : 'bg-slate-100'">
          <div
            class="h-full rounded-full transition-all"
            :class="limitReached ? 'bg-amber-500' : 'bg-brand-600'"
            :style="{ width: usedPct + '%' }"
          />
        </div>
      </div>

      <p v-if="!loaded" class="py-6 text-center text-sm text-slate-500">Memuat perangkat...</p>
      <p v-else-if="!myDevices.length" class="py-6 text-center text-sm text-slate-500">Belum ada perangkat terdaftar</p>

      <ul v-else class="space-y-2.5">
        <li
          v-for="d in myDevices"
          :key="d.id"
          class="flex items-start gap-3 rounded-xl p-3.5"
          :class="bare ? 'bg-white ring-1 ring-slate-100' : 'bg-slate-50'"
        >
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-500 ring-1 ring-slate-200">
            <component :is="iconFor(d.os)" class="h-5 w-5" />
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <p class="truncate text-sm font-semibold text-slate-800">{{ d.device }}</p>
              <span v-if="d.deviceId === thisDeviceId" class="badge badge-info">Perangkat ini</span>
            </div>
            <p class="text-xs text-slate-500">{{ d.os }} - diajukan {{ formatDateTime(d.requestedAt) }}</p>
            <p v-if="d.status === 'Ditolak' && d.reason" class="mt-1 text-xs text-rose-600">Alasan: {{ d.reason }}</p>
          </div>
          <StatusBadge :status="d.status" />
        </li>
      </ul>

      <p class="mt-4 rounded-xl p-3 text-xs text-slate-500" :class="bare ? 'bg-white ring-1 ring-slate-100' : 'bg-slate-50'">
        <template v-if="limitReached">
          Batas perangkat tercapai. Hubungi HR untuk menambah batas atau mengganti perangkat.
        </template>
        <template v-else>
          Mau menambah perangkat? Buka IAMS dari perangkat lain, masuk dengan akun ini, lalu ajukan perangkat di halaman Absen. Pengajuan akan diperiksa HR.
        </template>
      </p>
    </component>
  </div>
</template>
