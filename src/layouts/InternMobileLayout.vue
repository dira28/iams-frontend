<script setup>
import BottomNav from '../components/intern/BottomNav.vue'
import LayoutSwitch from '../components/intern/LayoutSwitch.vue'
</script>

<template>
  <div class="m-stage">
    <div class="m-shell">
      <div class="absolute right-3 top-3 z-40"><LayoutSwitch /></div>
      <main class="m-main"><slot /></main>
      <BottomNav />
    </div>
  </div>
</template>
