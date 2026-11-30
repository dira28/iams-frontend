<script setup lang="ts">
import BottomNav from '../components/BottomNav.vue'
import LayoutSwitch from '../components/LayoutSwitch.vue'
import DeviceNotice from '../../device/components/DeviceNotice.vue'
</script>

<template>
  <div class="m-stage">
    <div class="m-shell">
      <div class="absolute right-3 top-3 z-40"><LayoutSwitch /></div>
      <main class="m-main"><slot /></main>
      <DeviceNotice class="mx-3 mb-2 shrink-0" />
      <BottomNav />
    </div>
  </div>
</template>
