<script setup lang="ts">
defineProps({ title: String, subtitle: String })
</script>

<template>
  <header
    class="relative overflow-hidden rounded-b-[2rem] bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 px-5 pb-8 text-white"
    style="padding-top: max(2rem, env(safe-area-inset-top))"
  >
    <div class="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
    <div class="pointer-events-none absolute -bottom-14 -left-8 h-36 w-36 rounded-full bg-sky-300/25 blur-2xl" />
    <div class="relative">
      <p v-if="subtitle" class="text-sm text-white/75">{{ subtitle }}</p>
      <h1 v-if="title" class="text-xl font-bold">{{ title }}</h1>
      <slot />
    </div>
  </header>
</template>
