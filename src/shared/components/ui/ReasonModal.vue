<script setup lang="ts">
import { ref, watch } from 'vue'
import BaseModal from './BaseModal.vue'
import BaseButton from './BaseButton.vue'

const props = defineProps({
  title: String,
  label: { type: String, default: 'Alasan' },
  confirmText: { type: String, default: 'Tolak' },
  loading: Boolean,
})
const emit = defineEmits(['confirm'])
const open = defineModel({ type: Boolean, default: false })

const reason = ref('')
const error = ref('')

watch(open, (isOpen) => {
  if (!isOpen) return
  reason.value = ''
  error.value = ''
})

function confirm() {
  if (!reason.value.trim()) {
    error.value = `${props.label} wajib diisi`
    return
  }
  emit('confirm', reason.value.trim())
}
</script>

<template>
  <BaseModal v-model="open" :title="title">
    <label class="field-label">{{ label }}</label>
    <textarea v-model="reason" rows="3" class="input !py-3" :class="error && 'input-error'" />
    <p v-if="error" class="mt-1 text-xs text-rose-600">{{ error }}</p>

    <template #footer>
      <BaseButton variant="secondary" @click="open = false">Batal</BaseButton>
      <button class="btn btn-danger" :disabled="loading" @click="confirm">{{ confirmText }}</button>
    </template>
  </BaseModal>
</template>
