<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
</script>

<template>
  <div class="flex items-start gap-3 rounded-xl bg-sky-50 p-3.5 text-sm text-sky-800 ring-1 ring-sky-100">
    <Trash2 class="mt-0.5 h-4 w-4 shrink-0" />
    <p>
      Data ini tidak dihapus permanen. Ia dipindahkan ke halaman <b>Data Terhapus</b> dan bisa dipulihkan dari sana kapan saja.
    </p>
  </div>
</template>
