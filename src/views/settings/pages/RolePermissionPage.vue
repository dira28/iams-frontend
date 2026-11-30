<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Lock, Save, RotateCcw } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import BaseCard from '../../../shared/components/ui/BaseCard.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import RoleCard from '../components/RoleCard.vue'
import ToggleRow from '../components/ToggleRow.vue'
import PermissionMatrix from '../components/PermissionMatrix.vue'
import { useAuthStore } from '../../auth/store/auth'
import { usePermission } from '../composables/usePermission'
import { roleMeta } from '../data/roleMeta'

const clone = (v) => JSON.parse(JSON.stringify(v))

const auth = useAuthStore()
const { roles, canEditRole, saveRole } = usePermission()

const roleKey = ref('HR')
const draft = ref(null)
const saved = ref(false)

const current = computed(() => roles.value.find((r) => r.role === roleKey.value))
const meta = computed(() => roleMeta[roleKey.value] ?? roleMeta.default)
const isSuperAdmin = computed(() => auth.user?.role === 'SUPER_ADMIN')
const editable = computed(() => canEditRole(roleKey.value))
const systemEditable = computed(() => editable.value && isSuperAdmin.value)
const dirty = computed(() => JSON.stringify(draft.value) !== JSON.stringify(current.value))
const enabledMenus = computed(() => draft.value.menus.filter((m) => m.enabled).length)

const lockReason = computed(() => {
  if (editable.value) return ''
  if (roleKey.value === 'SUPER_ADMIN') return 'Role Super Admin dikunci agar akses ke sistem tidak hilang.'
  if (current.value?.isSystem && !isSuperAdmin.value) return 'Role sistem hanya bisa diubah oleh Super Admin.'
  return 'Kamu tidak punya izin untuk mengubah role.'
})

function selectRole(key) {
  if (key === roleKey.value) return
  if (dirty.value && !confirm('Perubahan belum disimpan. Pindah role?')) return
  roleKey.value = key
}

function reset() {
  draft.value = clone(current.value)
  saved.value = false
}

function save() {
  if (!editable.value) return
  saveRole(draft.value)
  saved.value = true
}

watch(roleKey, reset, { immediate: true })
watch(dirty, (isDirty) => isDirty && (saved.value = false))
</script>

<template>
  <PageHeader title="Role & Permission" subtitle="Atur akses aplikasi dan menu untuk setiap role" />

  <div v-if="draft" class="grid gap-6 xl:grid-cols-[18rem_minmax(0,1fr)]">
    <aside>
      <p class="mb-3 px-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Pilih role</p>
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
        <RoleCard v-for="r in roles" :key="r.role" :role="r" :active="r.role === roleKey" @select="selectRole" />
      </div>
    </aside>

    <section class="min-w-0 space-y-6">
      <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 p-5 text-white sm:p-6">
        <div class="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div class="relative flex flex-wrap items-center gap-4">
          <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
            <component :is="meta.icon" class="h-7 w-7" />
          </span>
          <div class="min-w-0 flex-1">
            <h2 class="text-xl font-bold">{{ current.label }}</h2>
            <p class="text-sm text-white/80">{{ meta.description }}</p>
          </div>
          <div class="flex flex-wrap gap-2 text-xs font-semibold">
            <span class="rounded-full bg-white/15 px-3 py-1.5">{{ enabledMenus }}/{{ draft.menus.length }} menu aktif</span>
            <span v-if="draft.isSystem" class="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5"><Lock class="h-3 w-3" /> System</span>
          </div>
        </div>
      </div>

      <div v-if="lockReason" class="flex items-center gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-100">
        <Lock class="h-5 w-5 shrink-0" /> {{ lockReason }}
      </div>

      <BaseCard title="Akses aplikasi">
        <div class="grid gap-3 md:grid-cols-2">
          <ToggleRow v-model="draft.webAdmin" title="Web Admin" description="Boleh membuka Internship System" :disabled="!editable" />
          <ToggleRow v-model="draft.isSystem" title="Is System" description="Role dikunci, hanya Super Admin yang bisa mengubah" :disabled="!systemEditable" />
        </div>
      </BaseCard>

      <BaseCard title="Permission menu">
        <PermissionMatrix v-model="draft.menus" :disabled="!editable" />
      </BaseCard>

      <details class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-100">
        <summary class="cursor-pointer text-sm font-semibold text-slate-700">Lihat struktur JSON</summary>
        <pre class="mt-3 max-h-96 overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">{{ JSON.stringify(draft, null, 2) }}</pre>
      </details>

      <div
        v-if="editable"
        class="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-2xl bg-white/90 p-3 shadow-lg ring-1 ring-slate-200 backdrop-blur"
      >
        <p class="flex-1 px-1 text-sm" :class="dirty ? 'text-amber-700' : saved ? 'text-emerald-600' : 'text-slate-400'">
          {{ dirty ? 'Ada perubahan yang belum disimpan' : saved ? 'Semua perubahan tersimpan' : 'Belum ada perubahan' }}
        </p>
        <BaseButton variant="secondary" :disabled="!dirty" @click="reset"><RotateCcw class="h-4 w-4" /> Batalkan</BaseButton>
        <BaseButton :disabled="!dirty" @click="save"><Save class="h-4 w-4" /> Simpan</BaseButton>
      </div>
    </section>
  </div>
</template>
