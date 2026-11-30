<script setup lang="ts">
defineProps({
  label: String,
  value: String,
  icon: [Object, Function],
  tone: { type: String, default: 'bg-slate-100 text-slate-600' },
  note: String,
  photo: String,
})
</script>

<template>
  <div class="flex items-center gap-4 rounded-2xl bg-slate-50 p-4">
    <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" :class="tone">
      <component :is="icon" class="h-6 w-6" />
    </span>
    <div class="min-w-0 flex-1">
      <p class="text-xs text-slate-500">{{ label }}</p>
      <p class="mt-0.5 text-2xl font-bold tabular-nums text-slate-800">{{ value }}</p>
      <p v-if="note" class="mt-0.5 truncate text-[11px] text-slate-500" :title="note">{{ note }}</p>
    </div>
    <img v-if="photo" :src="photo" alt="Foto bukti absen" class="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-slate-200" />
  </div>
</template>
