<script setup lang="ts">
import type { PropType } from 'vue'
import { computed } from 'vue'
import BaseCheckbox from '../../../shared/components/ui/BaseCheckbox.vue'
import BaseSwitch from '../../../shared/components/ui/BaseSwitch.vue'
import { permissionMenus, actionLabels } from '../data/permissions'

defineProps({ disabled: Boolean })
const menus = defineModel({ type: Array as PropType<any[]>, required: true })

const actions = Object.keys(actionLabels)
const rows = computed(() =>
  permissionMenus
    .map((def) => ({ def, entry: menus.value.find((m) => m.name === def.name) }))
    .filter((r) => r.entry),
)

const update = (name, patch) =>
  (menus.value = menus.value.map((m) => (m.name === name ? patch(m) : m)))

const setEnabled = (name, enabled) => update(name, (m) => ({ ...m, enabled }))
const setAccess = (name, action, value) =>
  update(name, (m) => ({ ...m, access: { ...m.access, [action]: value } }))
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[42rem] text-sm">
      <thead>
        <tr class="text-xs font-semibold uppercase tracking-wide text-slate-400">
          <th class="px-4 py-3 text-left">Menu</th>
          <th class="px-2 py-3 text-center">Tampil</th>
          <th v-for="a in actions" :key="a" class="px-2 py-3 text-center">{{ actionLabels[a] }}</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        <tr v-for="{ def, entry } in rows" :key="def.name" class="transition hover:bg-slate-50/70">
          <td class="px-4 py-3.5 font-medium" :class="entry.enabled ? 'text-slate-800' : 'text-slate-400'">{{ def.label }}</td>
          <td class="px-2 py-3.5">
            <div class="flex justify-center">
              <BaseSwitch
                :model-value="entry.enabled"
                :label="`Tampilkan ${def.label}`"
                :disabled="disabled"
                @update:model-value="setEnabled(def.name, $event)"
              />
            </div>
          </td>
          <td v-for="a in actions" :key="a" class="px-2 py-3.5 text-center">
            <BaseCheckbox
              v-if="def.actions.includes(a)"
              :model-value="entry.access[a]"
              :aria-label="`${actionLabels[a]} ${def.label}`"
              :disabled="disabled || !entry.enabled"
              @update:model-value="setAccess(def.name, a, $event)"
            />
            <span v-else class="text-slate-300">-</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
