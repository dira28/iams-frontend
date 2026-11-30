<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { Camera, RefreshCw, Check, Loader2 } from 'lucide-vue-next'
import BaseModal from './BaseModal.vue'
import BaseButton from './BaseButton.vue'

const props = defineProps({
  title: { type: String, default: 'Ambil foto' },
  hint: String,
  // Called at capture time, returns the text lines to burn into the photo
  stamp: { type: Function, default: () => [] },
})
const emit = defineEmits(['capture'])
const open = defineModel({ type: Boolean, default: false })

const MAX_WIDTH = 640
const QUALITY = 0.7
const ERRORS = {
  NotAllowedError: 'Izin kamera ditolak. Aktifkan izin kamera di browser lalu coba lagi.',
  NotFoundError: 'Kamera tidak ditemukan di perangkat ini.',
  NotReadableError: 'Kamera sedang dipakai aplikasi lain.',
}

const video = ref(null)
const state = ref('idle') // idle | starting | live | captured | error
const error = ref('')
const photo = ref('')
let stream = null

function stopStream() {
  stream?.getTracks().forEach((t) => t.stop())
  stream = null
}

function fail(message) {
  stopStream()
  error.value = message
  state.value = 'error'
}

async function startCamera() {
  stopStream()
  photo.value = ''
  error.value = ''
  state.value = 'starting'

  if (!navigator.mediaDevices?.getUserMedia) {
    return fail('Kamera tidak tersedia. Buka aplikasi lewat HTTPS atau localhost.')
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false,
    })
    state.value = 'live'
    await nextTick()
    video.value.srcObject = stream
    await video.value.play()
  } catch (e) {
    fail(ERRORS[e.name] ?? 'Kamera tidak bisa dibuka.')
  }
}

function drawStamp(ctx, canvas) {
  const lines = props.stamp()
  if (!lines.length) return
  const size = Math.max(12, Math.round(canvas.width / 38))
  const pad = Math.round(size * 0.7)
  const lineHeight = Math.round(size * 1.4)
  const barHeight = lines.length * lineHeight + pad * 2

  ctx.fillStyle = 'rgba(15, 23, 42, 0.65)'
  ctx.fillRect(0, canvas.height - barHeight, canvas.width, barHeight)
  ctx.fillStyle = '#ffffff'
  ctx.font = `600 ${size}px sans-serif`
  ctx.textBaseline = 'top'
  lines.forEach((line, i) => ctx.fillText(line, pad, canvas.height - barHeight + pad + i * lineHeight))
}

function capture() {
  const el = video.value
  if (!el?.videoWidth) return

  const scale = Math.min(1, MAX_WIDTH / el.videoWidth)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(el.videoWidth * scale)
  canvas.height = Math.round(el.videoHeight * scale)

  const ctx = canvas.getContext('2d')
  ctx.drawImage(el, 0, 0, canvas.width, canvas.height)
  drawStamp(ctx, canvas)

  photo.value = canvas.toDataURL('image/jpeg', QUALITY)
  state.value = 'captured'
  stopStream()
}

function confirm() {
  emit('capture', photo.value)
  open.value = false
}

watch(open, async (isOpen) => {
  if (isOpen) {
    await nextTick()
    startCamera()
    return
  }
  stopStream()
  state.value = 'idle'
  photo.value = ''
})

onBeforeUnmount(stopStream)
</script>

<template>
  <BaseModal v-model="open" :title="title">
    <div class="space-y-4">
      <p v-if="hint" class="rounded-xl bg-amber-50 px-3.5 py-3 text-sm text-amber-800 ring-1 ring-amber-100">{{ hint }}</p>

      <div class="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-900">
        <video v-show="state === 'live'" ref="video" class="h-full w-full -scale-x-100 object-cover" playsinline muted autoplay />
        <img v-if="state === 'captured'" :src="photo" alt="Hasil foto" class="h-full w-full object-cover" />

        <div v-if="state === 'starting'" class="absolute inset-0 flex items-center justify-center text-white">
          <Loader2 class="h-8 w-8 animate-spin" />
        </div>
        <div v-if="state === 'error'" class="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-sm text-white/90">
          <Camera class="h-8 w-8 opacity-70" />
          {{ error }}
        </div>
      </div>

      <p class="text-xs text-slate-500">Foto harus diambil langsung dari kamera. Tidak bisa memilih dari galeri atau file.</p>
    </div>

    <template #footer>
      <BaseButton variant="secondary" @click="open = false">Batal</BaseButton>
      <BaseButton v-if="state === 'live'" @click="capture"><Camera class="h-4 w-4" /> Ambil foto</BaseButton>
      <template v-else-if="state === 'captured'">
        <BaseButton variant="secondary" @click="startCamera"><RefreshCw class="h-4 w-4" /> Ulangi</BaseButton>
        <BaseButton @click="confirm"><Check class="h-4 w-4" /> Gunakan foto</BaseButton>
      </template>
      <BaseButton v-else-if="state === 'error'" @click="startCamera"><RefreshCw class="h-4 w-4" /> Coba lagi</BaseButton>
    </template>
  </BaseModal>
</template>
