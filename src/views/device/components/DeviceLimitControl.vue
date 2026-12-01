<script setup lang="ts">
import { computed, ref } from 'vue'
import { SlidersHorizontal, Minus, Plus } from 'lucide-vue-next'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import { deviceService, DEVICE_LIMIT } from '../services/deviceService'
import { usePermission } from '../../settings/composables/usePermission'

const { can } = usePermission()
const allowed = computed(() => can('approval_device', 'approve'))

const current = ref(deviceService.getMaxDevices())
const draft = ref(current.value)
const open = ref(false)
const saving = ref(false)
const error = ref('')

function show() {
  draft.value = current.value
  error.value = ''
  open.value = true
}

const step = (n) => (draft.value = Math.min(DEVICE_LIMIT.max, Math.max(DEVICE_LIMIT.min, draft.value + n)))

async function save() {
  saving.value = true
  error.value = ''
  try {
    await deviceService.setMaxDevices(draft.value)
    current.value = deviceService.getMaxDevices()
    open.value = false
  } catch (e) {
    error.value = e.message
  }
  saving.value = false
}
</script>

<template>
  <template v-if="allowed">
    <button type="button" class="btn btn-secondary btn-sm" @click="show">
      <SlidersHorizontal class="h-4 w-4" /> Batas perangkat: {{ current }}
    </button>

    <BaseModal v-model="open" title="Batas perangkat per peserta">
      <p class="text-sm text-slate-500">
        Jumlah maksimal perangkat yang boleh terdaftar di satu akun peserta (tidak termasuk yang ditolak).
      </p>

      <div class="mt-5 flex items-center justify-center gap-5">
        <button
          type="button"
          class="btn btn-secondary !min-h-12 !w-12 !px-0"
          aria-label="Kurangi"
          :disabled="draft <= DEVICE_LIMIT.min"
          @click="step(-1)"
        >
          <Minus class="h-5 w-5" />
        </button>
        <p class="w-16 text-center text-4xl font-bold tabular-nums text-slate-800">{{ draft }}</p>
        <button
          type="button"
          class="btn btn-secondary !min-h-12 !w-12 !px-0"
          aria-label="Tambah"
          :disabled="draft >= DEVICE_LIMIT.max"
          @click="step(1)"
        >
          <Plus class="h-5 w-5" />
        </button>
      </div>

      <p class="mt-4 text-center text-xs text-slate-400">Rentang {{ DEVICE_LIMIT.min }} sampai {{ DEVICE_LIMIT.max }}, default {{ DEVICE_LIMIT.default }}</p>
      <button
        v-if="draft !== DEVICE_LIMIT.default"
        type="button"
        class="mx-auto mt-1 block text-xs font-semibold text-brand-600 hover:text-brand-700"
        @click="draft = DEVICE_LIMIT.default"
      >
        Kembalikan ke default
      </button>

      <p class="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
        Berlaku untuk semua peserta. Kalau diturunkan di bawah jumlah perangkat yang sudah terdaftar, perangkat lama tetap ada, hanya pengajuan baru yang diblokir.
      </p>
      <p v-if="error" class="mt-3 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">{{ error }}</p>

      <template #footer>
        <BaseButton variant="secondary" @click="open = false">Batal</BaseButton>
        <BaseButton :loading="saving" @click="save">Simpan</BaseButton>
      </template>
    </BaseModal>
  </template>
</template>
