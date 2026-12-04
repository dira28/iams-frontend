<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import ToggleRow from './ToggleRow.vue'
import { usePermission } from '../composables/usePermission'

const props = defineProps({ isSuperAdmin: Boolean })
const emit = defineEmits(['created'])
const open = defineModel({ type: Boolean, default: false })

const { roles, defaultRole, addRole, canCopyRole } = usePermission()

const form = reactive({ label: '', description: '', copyFrom: '', webAdmin: true, isSystem: false, isDefault: false })
const errors = reactive({ label: '' })
const serverError = ref('')

// Kode otomatis dari nama, mis. "Koordinator Magang" -> KOORDINATOR_MAGANG
const code = computed(() =>
  form.label.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, ''),
)

// Hanya role yang permission-nya tidak melebihi akses sendiri yang bisa disalin
const copyOptions = computed(() => roles.value.filter((r) => canCopyRole(r)))

// Role dengan akses Web Admin tidak boleh jadi default
watch(() => form.webAdmin, (v) => v && (form.isDefault = false))

const defaultHint = computed(() =>
  form.webAdmin
    ? 'Tidak tersedia untuk role dengan akses Web Admin'
    : `Otomatis diberikan ke akun yang baru mendaftar${defaultRole.value ? `, menggantikan ${defaultRole.value.label}` : ''}`,
)

watch(open, (isOpen) => {
  if (!isOpen) return
  Object.assign(form, { label: '', description: '', copyFrom: '', webAdmin: true, isSystem: false, isDefault: false })
  errors.label = ''
  serverError.value = ''
})

function submit() {
  serverError.value = ''
  errors.label = form.label.trim().length >= 3 ? '' : 'Nama role minimal 3 karakter'
  if (errors.label) return
  try {
    const role = addRole({
      label: form.label,
      role: code.value,
      description: form.description,
      webAdmin: form.webAdmin,
      isSystem: props.isSuperAdmin && form.isSystem,
      isDefault: props.isSuperAdmin && form.isDefault,
      copyFrom: form.copyFrom,
    })
    emit('created', role)
    open.value = false
  } catch (e) {
    serverError.value = e.message
  }
}
</script>

<template>
  <BaseModal v-model="open" title="Tambah Role">
    <div class="space-y-4">
      <div>
        <BaseInput v-model="form.label" label="Nama role" placeholder="Contoh: Koordinator Magang" :error="errors.label" />
        <p v-if="code" class="mt-1.5 text-xs text-slate-500">Kode role: <span class="font-mono font-semibold text-slate-700">{{ code }}</span></p>
      </div>

      <BaseInput v-model="form.description" label="Deskripsi (opsional)" placeholder="Fungsi role ini" />

      <BaseInput v-model="form.copyFrom" label="Salin permission dari" as="select">
        <option value="">Mulai tanpa akses</option>
        <option v-for="r in copyOptions" :key="r.role" :value="r.role">{{ r.label }}</option>
      </BaseInput>

      <ToggleRow v-model="form.webAdmin" title="Web Admin" description="Boleh membuka Internship System" />

      <!-- Is System dan Is Default hanya terlihat oleh Super Admin -->
      <ToggleRow
        v-if="isSuperAdmin"
        v-model="form.isSystem"
        title="Is System"
        description="Role dikunci, hanya Super Admin yang bisa mengubah"
      />
      <ToggleRow
        v-if="isSuperAdmin"
        v-model="form.isDefault"
        title="Is Default"
        :description="defaultHint"
        :disabled="form.webAdmin"
      />

      <p v-if="serverError" class="rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">{{ serverError }}</p>
    </div>

    <template #footer>
      <BaseButton variant="secondary" @click="open = false">Batal</BaseButton>
      <BaseButton @click="submit">Tambah Role</BaseButton>
    </template>
  </BaseModal>
</template>
