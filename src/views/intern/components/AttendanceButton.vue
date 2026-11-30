<script setup lang="ts">
import { computed } from 'vue'
import { LogIn, LogOut, Check, Loader2 } from 'lucide-vue-next'

const props = defineProps({
  stage: { type: String, required: true },
  cooldown: { type: Number, default: 0 },
  disabled: Boolean,
  size: { type: String, default: 'md' },
  busyText: { type: String, default: '' },
})
defineEmits(['press'])

const ACTIONS = {
  in: { label: 'Absen Masuk', icon: LogIn, cls: 'from-brand-600 to-brand-500 shadow-brand-500/40', pulse: true, hint: 'Ketuk tombol untuk absen masuk' },
  out: { label: 'Absen Pulang', icon: LogOut, cls: 'from-rose-500 to-orange-400 shadow-rose-500/40', pulse: true, hint: '' },
  done: { label: 'Selesai', icon: Check, cls: 'from-emerald-500 to-teal-400 shadow-emerald-500/40', pulse: false, hint: 'Terima kasih, sampai jumpa besok!' },
}
const SIZES = {
  md: { box: 'h-44 w-44', button: 'h-36 w-36' },
  lg: { box: 'h-56 w-56', button: 'h-48 w-48' },
}

const action = computed(() => ACTIONS[props.stage])
</script>

<template>
  <div class="text-center">
    <div class="relative mx-auto flex items-center justify-center" :class="SIZES[size].box">
      <span
        v-if="action.pulse && cooldown === 0 && !busyText"
        class="pulse-ring absolute inset-0 rounded-full bg-gradient-to-br"
        :class="action.cls"
      />
      <button
        type="button"
        class="relative flex flex-col items-center justify-center gap-1.5 rounded-full bg-gradient-to-br text-white shadow-xl transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-70 disabled:saturate-50"
        :class="[action.cls, SIZES[size].button]"
        :disabled="disabled"
        @click="$emit('press')"
      >
        <span v-if="cooldown > 0" class="text-4xl font-bold tabular-nums">{{ cooldown }}</span>
        <Loader2 v-else-if="busyText" class="h-9 w-9 animate-spin" />
        <component :is="action.icon" v-else class="h-9 w-9" />
        <span class="text-sm font-semibold">{{ cooldown > 0 ? 'Tunggu' : busyText || action.label }}</span>
      </button>
    </div>

    <p v-if="cooldown > 0" class="mt-3 text-xs text-slate-400">Tombol aktif lagi dalam {{ cooldown }} detik</p>
    <p v-else-if="action.hint" class="mt-3 text-sm text-slate-500">{{ action.hint }}</p>
  </div>
</template>
