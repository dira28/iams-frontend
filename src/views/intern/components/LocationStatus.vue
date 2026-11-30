<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { MapPin, Loader2 } from 'lucide-vue-next'
import { useLocation } from '../composables/useLocation'

defineProps({ variant: { type: String, default: 'chip' } })

const { office, result, locating, error, status, refresh } = useLocation()

const view = computed(() => {
  const r = result.value
  switch (status.value) {
    case 'inside':
      return { tone: 'bg-emerald-50 text-emerald-700', box: 'bg-emerald-50 text-emerald-600', chip: `Dalam radius (${r.distance} m)`, text: `Dalam radius, ${r.distance} m dari kantor (akurasi ±${r.accuracy} m)`, badge: 'Valid', badgeCls: 'badge-success' }
    case 'outside':
      return { tone: 'bg-amber-50 text-amber-700', box: 'bg-amber-50 text-amber-600', chip: `Di luar radius (${r.distance} m), wajib foto`, text: `Di luar radius, ${r.distance} m dari kantor. Foto bukti wajib saat absen`, badge: 'Perlu foto', badgeCls: 'badge-warning' }
    case 'error':
      return { tone: 'bg-rose-50 text-rose-700', box: 'bg-rose-50 text-rose-600', chip: 'Lokasi gagal, ketuk untuk coba lagi', text: error.value, badge: 'Coba lagi', badgeCls: 'badge-danger' }
    default:
      return { tone: 'bg-slate-100 text-slate-600', box: 'bg-slate-100 text-slate-500', chip: 'Mencari lokasi...', text: 'Mencari lokasi...', badge: '...', badgeCls: 'badge-neutral' }
  }
})

onMounted(() => status.value === 'idle' && refresh())
</script>

<template>
  <button
    v-if="variant === 'chip'"
    type="button"
    class="inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition hover:opacity-80"
    :class="view.tone"
    :title="`${office.name} - ketuk untuk memperbarui lokasi`"
    @click="refresh"
  >
    <Loader2 v-if="locating" class="h-3.5 w-3.5 shrink-0 animate-spin" />
    <MapPin v-else class="h-3.5 w-3.5 shrink-0" />
    <span class="truncate">{{ view.chip }}</span>
  </button>

  <div v-else class="m-card relative flex items-center gap-3 p-4">
    <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" :class="view.box">
      <Loader2 v-if="locating" class="h-5 w-5 animate-spin" />
      <MapPin v-else class="h-5 w-5" />
    </div>
    <div class="min-w-0 flex-1">
      <p class="truncate text-sm font-semibold text-slate-800">{{ office.name }}</p>
      <p class="text-xs text-slate-500">{{ view.text }}</p>
    </div>
    <button type="button" class="badge" :class="view.badgeCls" @click="refresh">{{ view.badge }}</button>
  </div>
</template>
