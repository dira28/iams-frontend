<script setup lang="ts">
import type { PropType } from 'vue'
import { Plus, X } from 'lucide-vue-next'

defineProps({ placeholder: String, addLabel: { type: String, default: 'Tambah' } })
const items = defineModel({ type: Array as PropType<any[]>, default: () => [''] })

const add = () => (items.value = [...items.value, ''])
const remove = (i) => (items.value = items.value.filter((_, idx) => idx !== i))
const update = (i, v) => {
  const copy = [...items.value]
  copy[i] = v
  items.value = copy
}
</script>

<template>
  <div class="space-y-2">
    <div v-for="(item, i) in items" :key="i" class="flex items-center gap-2">
      <input :value="item" class="input" :placeholder="placeholder" @input="update(i, ($event.target as HTMLInputElement).value)" />
      <button
        type="button"
        class="btn btn-ghost !min-h-11 !px-2.5"
        aria-label="Hapus"
        :disabled="items.length === 1"
        @click="remove(i)"
      >
        <X class="h-4 w-4" />
      </button>
    </div>
    <button type="button" class="btn btn-ghost btn-sm !text-brand-600" @click="add">
      <Plus class="h-4 w-4" /> {{ addLabel }}
    </button>
  </div>
</template>
