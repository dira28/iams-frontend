<script setup lang="ts">
import { computed } from 'vue'
import { uniqueId } from '../../../shared/utils/uid'
import type { CertificateTemplate } from '../data/certificateTemplates'

const props = defineProps<{ template: CertificateTemplate }>()

const MEDAL = { cx: 154, cy: 224, r: 74 }
const CORNERS: Array<[number, number]> = [[38, 38], [1085, 38], [38, 756], [1085, 756]]
const goldId = uniqueId('cert-gold')
const ringId = uniqueId('cert-ring')

const palette = computed(() => props.template.palette)
const isDiagonal = computed(() => props.template.layout === 'diagonal')

function starPoints(cx: number, cy: number, outer: number, inner: number): string {
  return Array.from({ length: 10 }, (_, i) => {
    const radius = i % 2 === 0 ? outer : inner
    const angle = (Math.PI / 5) * i - Math.PI / 2
    return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`
  }).join(' ')
}

// Laurel leaves, mirrored for the right side
const leaves = Array.from({ length: 9 }, (_, i) => {
  const degrees = 100 + i * 17
  const radians = (degrees * Math.PI) / 180
  return { x: 50 * Math.cos(radians), y: 50 * Math.sin(radians), rotate: degrees }
})
</script>

<template>
  <g v-if="isDiagonal">
    <polygon points="259,0 453,0 239,372 44,372" :fill="palette.shapes[1]" />
    <polygon points="0,0 259,0 44,372 0,448" :fill="palette.shapes[0]" />
    <polygon points="100,279 190,289 342,556 247,718 0,448" :fill="palette.shapes[2]" />
    <polygon points="0,448 247,718 291,794 0,794" :fill="palette.shapes[3]" />

    <defs>
      <radialGradient :id="goldId" cx="35%" cy="30%" r="80%">
        <stop offset="0%" stop-color="#fde08d" />
        <stop offset="55%" stop-color="#d8a842" />
        <stop offset="100%" stop-color="#a8761a" />
      </radialGradient>
      <linearGradient :id="ringId" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f6d57a" />
        <stop offset="100%" stop-color="#b98524" />
      </linearGradient>
    </defs>
    <circle :cx="MEDAL.cx" :cy="MEDAL.cy" :r="MEDAL.r" :fill="`url(#${ringId})`" />
    <circle :cx="MEDAL.cx" :cy="MEDAL.cy" :r="MEDAL.r - 9" :fill="`url(#${goldId})`" stroke="#f2d27a" stroke-width="1.5" />
    <g v-for="(leaf, i) in leaves" :key="i" fill="#fff6dc" fill-opacity="0.92">
      <ellipse
        :cx="MEDAL.cx + leaf.x" :cy="MEDAL.cy + leaf.y" rx="3.4" ry="8"
        :transform="`rotate(${leaf.rotate} ${MEDAL.cx + leaf.x} ${MEDAL.cy + leaf.y})`"
      />
      <ellipse
        :cx="MEDAL.cx - leaf.x" :cy="MEDAL.cy + leaf.y" rx="3.4" ry="8"
        :transform="`rotate(${-leaf.rotate} ${MEDAL.cx - leaf.x} ${MEDAL.cy + leaf.y})`"
      />
    </g>
    <polygon :points="starPoints(MEDAL.cx, MEDAL.cy - 2, 24, 10)" fill="#ffffff" />
  </g>

  <g v-else fill="none">
    <rect x="24" y="24" width="1075" height="746" :stroke="palette.frame" stroke-width="5" />
    <rect x="38" y="38" width="1047" height="718" :stroke="palette.frame" stroke-width="1.5" />
    <rect
      v-for="([x, y], i) in CORNERS" :key="i"
      x="-8" y="-8" width="16" height="16" :fill="palette.frame"
      :transform="`translate(${x} ${y}) rotate(45)`"
    />
  </g>
</template>
