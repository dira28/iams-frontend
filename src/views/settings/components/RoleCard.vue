<script setup lang="ts">
import { computed } from 'vue'
import { Lock } from 'lucide-vue-next'
import { roleMeta } from '../data/roleMeta'

const props = defineProps({ role: { type: Object, required: true }, active: Boolean })
defineEmits(['select'])

const meta = computed(() => roleMeta[props.role.role] ?? roleMeta.default)
</script>

<template>
  <button
    type="button"
    class="flex w-full items-center gap-3 rounded-2xl p-3.5 text-left ring-1 transition"
    :class="active ? 'bg-brand-50 ring-2 ring-brand-500' : 'bg-white ring-slate-200 hover:bg-slate-50'"
    :aria-pressed="active"
    @click="$emit('select', role.role)"
  >
    <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" :class="meta.tone">
      <component :is="meta.icon" class="h-5 w-5" />
    </span>
    <span class="min-w-0 flex-1">
      <span class="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-slate-800">
        {{ role.label }}
        <Lock v-if="role.isSystem" class="h-3.5 w-3.5 text-slate-400" />
        <span v-if="role.isDefault" class="badge badge-info !px-2 !py-0.5 !text-[10px]">Default</span>
      </span>
      <span class="block text-xs text-slate-500">{{ role.description || meta.description }}</span>
    </span>
  </button>
</template>
