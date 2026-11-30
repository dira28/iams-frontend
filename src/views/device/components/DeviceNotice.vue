<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { Smartphone, Clock, ShieldAlert } from 'lucide-vue-next'
import { useDevice } from '../composables/useDevice'

const { device, loaded, busy, error, deviceOk, refresh, request } = useDevice()

const view = computed(() => {
  if (!loaded.value || deviceOk.value) return null

  const status = device.value?.status
  if (status === 'Menunggu') {
    return {
      icon: Clock,
      tone: 'bg-sky-50 text-sky-800 ring-sky-100',
      title: 'Menunggu persetujuan perangkat',
      text: `${device.value.device} sedang diperiksa HR. Kamu bisa absen setelah disetujui.`,
    }
  }
  if (status === 'Ditolak') {
    return {
      icon: ShieldAlert,
      tone: 'bg-rose-50 text-rose-800 ring-rose-100',
      title: 'Perangkat ditolak',
      text: device.value.reason ? `Alasan: ${device.value.reason}` : 'Hubungi HR atau ajukan ulang.',
      action: 'Ajukan ulang',
    }
  }
  return {
    icon: Smartphone,
    tone: 'bg-amber-50 text-amber-800 ring-amber-100',
    title: 'Perangkat belum terdaftar',
    text: 'Daftarkan perangkat ini agar bisa melakukan absensi.',
    action: 'Daftarkan perangkat',
  }
})

onMounted(refresh)
</script>

<template>
  <div v-if="view" class="flex flex-wrap items-center gap-3 rounded-2xl p-3.5 text-sm ring-1" :class="view.tone" role="status">
    <component :is="view.icon" class="h-5 w-5 shrink-0" />
    <div class="min-w-0 flex-1">
      <p class="font-semibold">{{ view.title }}</p>
      <p class="text-xs opacity-80">{{ view.text }}</p>
      <p v-if="error" class="mt-1 text-xs text-rose-700">{{ error }}</p>
    </div>
    <button v-if="view.action" class="btn btn-primary btn-sm" :disabled="busy" @click="request">{{ view.action }}</button>
  </div>
</template>
