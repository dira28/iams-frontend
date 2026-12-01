<script setup lang="ts">
import { reactive, watch } from 'vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import CertificateTemplatePicker from './CertificateTemplatePicker.vue'
import type { CertificateData, CertificateSettings } from '../types'

const props = defineProps<{
  title: string
  initial: CertificateSettings
  sample: Pick<CertificateData, 'name' | 'school' | 'code' | 'periodLabel'>
  saving?: boolean
  showApplyAll?: boolean
}>()
const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{ save: [settings: CertificateSettings, applyAll: boolean] }>()

const form = reactive<CertificateSettings & { applyAll: boolean }>({
  templateId: '',
  signerName: '',
  signerTitle: '',
  applyAll: false,
})
const errors = reactive({ signerName: '', signerTitle: '' })

watch(open, (isOpen) => {
  if (!isOpen) return
  Object.assign(form, props.initial, { applyAll: false })
  Object.assign(errors, { signerName: '', signerTitle: '' })
})

function submit() {
  errors.signerName = form.signerName.trim() ? '' : 'Nama penandatangan wajib diisi'
  errors.signerTitle = form.signerTitle.trim() ? '' : 'Jabatan wajib diisi'
  if (errors.signerName || errors.signerTitle) return
  emit(
    'save',
    { templateId: form.templateId, signerName: form.signerName.trim(), signerTitle: form.signerTitle.trim() },
    form.applyAll,
  )
}
</script>

<template>
  <BaseModal v-model="open" :title="title">
    <div class="space-y-5">
      <div>
        <label class="field-label">Template</label>
        <CertificateTemplatePicker
          v-model="form.templateId"
          :preview="{ ...sample, signerName: form.signerName || initial.signerName, signerTitle: form.signerTitle || initial.signerTitle }"
        />
      </div>

      <div class="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2">
        <BaseInput v-model="form.signerName" label="Nama penandatangan" :error="errors.signerName" />
        <BaseInput v-model="form.signerTitle" label="Jabatan" :error="errors.signerTitle" />
      </div>

      <label v-if="showApplyAll" class="flex items-start gap-2.5 text-sm text-slate-600">
        <input v-model="form.applyAll" type="checkbox" class="mt-0.5 h-4 w-4 rounded border-slate-300" />
        <span>Terapkan ke semua peserta (menimpa pengaturan khusus yang sudah ada)</span>
      </label>
    </div>

    <template #footer>
      <BaseButton variant="secondary" @click="open = false">Batal</BaseButton>
      <BaseButton :loading="saving" @click="submit">Simpan</BaseButton>
    </template>
  </BaseModal>
</template>
