<script setup lang="ts">
import InternHero from '../../components/InternHero.vue'
import MyNotifications from '../../../notification/components/MyNotifications.vue'
</script>

<template>
  <InternHero title="Notifikasi" subtitle="Informasi dan pengingat untuk kamu" />

  <div class="px-4 pb-6">
    <MyNotifications class="relative -mt-5" />
  </div>
</template>
