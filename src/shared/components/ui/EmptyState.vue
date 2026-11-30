<script setup lang="ts">
defineProps({ loading: Boolean, text: { type: String, default: 'Tidak ada data' } })
</script>

<template>
  <div class="rounded-2xl bg-white px-6 py-12 text-center text-sm text-slate-400 shadow-card ring-1 ring-slate-100">
    {{ loading ? 'Memuat...' : text }}
  </div>
</template>
