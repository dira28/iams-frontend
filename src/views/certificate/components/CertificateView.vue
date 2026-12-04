<script setup lang="ts">
import { computed } from 'vue'
import CertificateBackground from './CertificateBackground.vue'
import CertificateLogo from './CertificateLogo.vue'
import { findTemplate } from '../data/certificateTemplates'
import type { CertificateData } from '../types'

const props = defineProps<{ data: CertificateData }>()

const FONTS = {
  title: "'Playfair Display', Georgia, 'Times New Roman', serif",
  script: "'Great Vibes', 'Brush Script MT', 'Segoe Script', cursive",
  body: "Poppins, Inter, 'Segoe UI', sans-serif",
}
const STATEMENT = 'Has successfully completed an internship program at Amazink People Group, since'

const template = computed(() => findTemplate(props.data.templateId))
const cx = computed(() => template.value.centerX)
const palette = computed(() => template.value.palette)
const nameSize = computed(() => {
  const length = props.data.name.length
  return length > 28 ? 40 : length > 22 ? 48 : 58
})
</script>

<template>
  <svg
    viewBox="0 0 1123 794"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    :aria-label="`Sertifikat magang ${data.name}`"
    class="block h-auto w-full bg-white"
  >
    <rect width="1123" height="794" fill="#ffffff" />
    <CertificateBackground :template="template" />

    <CertificateLogo :x="cx - 124" :y="52" />
    <CertificateLogo :x="cx - 200" :y="505" :scale="1.6" :opacity="0.4" />

    <g text-anchor="middle">
      <text :x="cx" y="208" :fill="palette.title" :font-family="FONTS.title" font-size="64" font-weight="700" letter-spacing="11">CERTIFICATE</text>
      <text :x="cx" y="252" :fill="palette.accent" :font-family="FONTS.body" font-size="26" font-weight="600" letter-spacing="7">INTERNSHIP</text>
      <text :x="cx" y="277" :fill="palette.accent" :font-family="FONTS.body" font-size="15" letter-spacing="4">Proudly presented to :</text>

      <text :x="cx" y="340" :fill="palette.name" :font-family="FONTS.script" :font-size="nameSize">{{ data.name }}</text>

      <text :x="cx" y="379" :fill="palette.text" :font-family="FONTS.body" font-size="17">From</text>
      <text :x="cx" y="406" :fill="palette.text" :font-family="FONTS.body" font-size="19" font-weight="700">{{ data.school }}</text>
      <text :x="cx" y="440" :fill="palette.text" :font-family="FONTS.body" font-size="16">{{ STATEMENT }}</text>
      <text :x="cx" y="470" :fill="palette.text" :font-family="FONTS.body" font-size="19" font-weight="700">{{ data.periodLabel }}</text>

      <image v-if="data.stampUrl" :href="data.stampUrl" :x="cx - 175" y="556" width="110" height="110" preserveAspectRatio="xMidYMid meet" opacity="0.9" />
      <image v-if="data.signatureUrl" :href="data.signatureUrl" :x="cx - 90" y="574" width="180" height="82" preserveAspectRatio="xMidYMid meet" />
      <line :x1="cx - 130" :x2="cx + 130" y1="659" y2="659" :stroke="palette.frame" stroke-width="2" />
      <text :x="cx" y="683" :fill="palette.text" :font-family="FONTS.body" font-size="15" letter-spacing="3">{{ data.signerName }}</text>
      <text :x="cx" y="705" :fill="palette.text" :font-family="FONTS.body" font-size="12" font-weight="700" letter-spacing="3">{{ data.signerTitle }}</text>
      <text :x="cx" y="738" fill="#6b7280" :font-family="FONTS.body" font-size="11" letter-spacing="1">No. {{ data.code }}</text>
    </g>
  </svg>
</template>
