<script setup lang="ts">
import { useLayoutMode } from '../composables/useLayoutMode'
import InternMobileLayout from './InternMobileLayout.vue'
import InternDesktopLayout from './InternDesktopLayout.vue'

const { mode } = useLayoutMode()
</script>

<template>
  <component :is="mode === 'desktop' ? InternDesktopLayout : InternMobileLayout">
    <RouterView />
  </component>
</template>
