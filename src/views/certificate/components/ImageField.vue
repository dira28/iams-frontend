<script setup lang="ts">
import { ref } from 'vue'
import { ImagePlus, Trash2 } from 'lucide-vue-next'

defineProps<{ label: string; hint: string }>()
const model = defineModel<string>({ default: '' })

const MAX_BYTES = 1024 * 1024
const ALLOWED = ['image/png', 'image/jpeg', 'image/webp']
const error = ref('')

function onPick(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!ALLOWED.includes(file.type)) {
    error.value = 'Format harus PNG, JPG, atau WebP'
    return
  }
  if (file.size > MAX_BYTES) {
    error.value = 'Ukuran maksimal 1 MB'
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    model.value = String(reader.result)
    error.value = ''
  }
  reader.onerror = () => {
    error.value = 'Gagal membaca file'
  }
  reader.readAsDataURL(file)
}
</script>

<template>
  <div>
    <label class="field-label">{{ label }}</label>
    <div class="flex items-center gap-3 rounded-xl p-3 ring-1 ring-slate-200">
      <div class="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-50 ring-1 ring-slate-200">
        <img v-if="model" :src="model" alt="" class="max-h-full max-w-full object-contain" />
        <ImagePlus v-else class="h-5 w-5 text-slate-400" />
      </div>
      <div class="min-w-0 flex-1">
        <p class="text-xs text-slate-500">{{ hint }}</p>
        <div class="mt-2 flex flex-wrap gap-2">
          <label class="btn btn-secondary btn-sm cursor-pointer">
            {{ model ? 'Ganti' : 'Unggah' }}
            <input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="onPick" />
          </label>
          <button v-if="model" type="button" class="btn btn-secondary btn-sm !text-rose-600" @click="model = ''">
            <Trash2 class="h-4 w-4" /> Hapus
          </button>
        </div>
      </div>
    </div>
    <p v-if="error" class="mt-1 text-xs text-rose-600">{{ error }}</p>
  </div>
</template>
