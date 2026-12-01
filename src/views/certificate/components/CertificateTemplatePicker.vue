<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import CertificateView from './CertificateView.vue'
import { CERTIFICATE_TEMPLATES } from '../data/certificateTemplates'
import type { CertificateData } from '../types'

defineProps<{ preview: Omit<CertificateData, 'templateId'> }>()
const model = defineModel<string>({ default: '' })
</script>

<template>
  <div class="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Template sertifikat">
    <button
      v-for="t in CERTIFICATE_TEMPLATES"
      :key="t.id"
      type="button"
      role="radio"
      :aria-checked="model === t.id"
      class="relative overflow-hidden rounded-2xl p-2 text-left ring-1 transition"
      :class="model === t.id ? 'bg-brand-50 ring-2 ring-brand-500' : 'bg-white ring-slate-200 hover:bg-slate-50'"
      @click="model = t.id"
    >
      <CertificateView :data="{ ...preview, templateId: t.id }" class="rounded-lg ring-1 ring-slate-200" />
      <span class="mt-2 block px-1 text-sm font-semibold text-slate-800">{{ t.name }}</span>
      <span class="block px-1 pb-1 text-xs text-slate-500">{{ t.description }}</span>
      <span v-if="model === t.id" class="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-white">
        <Check class="h-3.5 w-3.5" stroke-width="3" />
      </span>
    </button>
  </div>
</template>
