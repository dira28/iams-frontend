<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { X } from 'lucide-vue-next'
import CertificateView from './CertificateView.vue'
import type { CertificateData } from '../types'

defineProps<{ data: CertificateData | null }>()
const open = defineModel<boolean>({ default: false })

const close = () => {
  open.value = false
}
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') close()
}

watch(open, (isOpen) => {
  if (isOpen) document.addEventListener('keydown', onKey)
  else document.removeEventListener('keydown', onKey)
})
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open && data"
      class="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/70 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau sertifikat"
      @click.self="close"
    >
      <div class="relative max-h-full w-full max-w-5xl overflow-auto rounded-2xl bg-white p-2 shadow-2xl">
        <button
          type="button"
          class="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/70 text-white transition hover:bg-slate-900"
          aria-label="Tutup"
          @click="close"
        >
          <X class="h-4 w-4" />
        </button>
        <div class="min-w-[44rem]"><CertificateView :data="data" /></div>
      </div>
    </div>
  </Teleport>
</template>
