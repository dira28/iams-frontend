<script setup lang="ts">
withDefaults(defineProps<{ x?: number; y?: number; scale?: number; opacity?: number }>(), {
  x: 0,
  y: 0,
  scale: 1,
  opacity: 1,
})
</script>

<template>
  <g :transform="`translate(${x} ${y}) scale(${scale})`" :opacity="opacity" fill="#3f51a8">
    <rect x="0" y="10" width="7" height="26" rx="3.5" />
    <rect x="10" y="4" width="7" height="34" rx="3.5" />
    <rect x="20" y="0" width="7" height="40" rx="3.5" />
    <rect x="30" y="10" width="7" height="28" rx="3.5" />
    <path d="M-2 40 Q18 66 39 40" fill="none" stroke="#3f51a8" stroke-width="6" stroke-linecap="round" />
    <text x="52" y="22" font-family="Poppins, Inter, sans-serif" font-size="21" font-weight="800">AMAZINK PEOPLE</text>
    <text x="52" y="46" font-family="Poppins, Inter, sans-serif" font-size="21" font-weight="800">GROUP</text>
  </g>
</template>
