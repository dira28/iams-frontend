<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { SlidersHorizontal, Trash2 } from 'lucide-vue-next'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import { leaveLimitService } from '../services/leaveLimitService'
import { useAuthStore } from '../../auth/store/auth'
import { useToast } from '../../../shared/composables/useToast'

const auth = useAuthStore()
const toast = useToast()

// Hanya Super Admin dan HR yang boleh mengatur batas izin
const allowed = computed(() => ['SUPER_ADMIN', 'HR'].includes(String(auth.user?.role ?? '')))

const open = ref(false)
const saving = ref(false)
const current = ref(0)
const interns = ref<{ nim: string; name: string }[]>([])

const form = reactive({ defaultDays: '6', excludeSick: true, overrides: {} as Record<string, number> })
const pick = reactive({ nim: '', days: '' })
const errors = reactive({ defaultDays: '', pick: '' })

const nameOf = (nim: string) => interns.value.find((i) => i.nim === nim)?.name ?? nim
const overrideList = computed(() => Object.entries(form.overrides))
const validDays = (v: string) => v !== '' && Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) <= 365

async function loadCurrent() {
  current.value = (await leaveLimitService.get()).defaultDays
}

async function openModal() {
  const [s, list] = await Promise.all([leaveLimitService.get(), leaveLimitService.getInterns()])
  interns.value = list
  Object.assign(form, { defaultDays: String(s.defaultDays), excludeSick: s.excludeSick, overrides: { ...s.overrides } })
  Object.assign(pick, { nim: '', days: '' })
  Object.assign(errors, { defaultDays: '', pick: '' })
  open.value = true
}

function addOverride() {
  errors.pick = !pick.nim ? 'Pilih peserta' : !validDays(String(pick.days)) ? 'Isi batas 0-365 hari' : ''
  if (errors.pick) return
  form.overrides = { ...form.overrides, [pick.nim]: Number(pick.days) }
  Object.assign(pick, { nim: '', days: '' })
}

function removeOverride(nim: string) {
  const { [nim]: _removed, ...rest } = form.overrides
  form.overrides = rest
}

async function save() {
  errors.defaultDays = validDays(form.defaultDays) ? '' : 'Isi angka 0-365'
  if (errors.defaultDays) return
  saving.value = true
  await leaveLimitService.save({ defaultDays: Number(form.defaultDays), excludeSick: form.excludeSick, overrides: form.overrides })
  saving.value = false
  open.value = false
  await loadCurrent()
  toast.success('Batas izin diperbarui')
}

onMounted(loadCurrent)
</script>

<template>
  <template v-if="allowed">
    <BaseButton variant="secondary" size="sm" @click="openModal">
      <SlidersHorizontal class="h-4 w-4" /> Batas izin: {{ current }} hari
    </BaseButton>

    <BaseModal v-model="open" title="Batas maksimal izin">
      <div class="space-y-5">
        <BaseInput v-model="form.defaultDays" label="Batas default per peserta (hari kerja)" type="number" :error="errors.defaultDays" />

        <label class="flex items-start gap-2.5 text-sm text-slate-600">
          <input v-model="form.excludeSick" type="checkbox" class="mt-0.5 h-4 w-4 rounded border-slate-300" />
          <span>Izin sakit tidak dihitung ke batas</span>
        </label>

        <div>
          <p class="field-label">Batas khusus peserta (opsional)</p>
          <div class="grid grid-cols-[1fr_6rem_auto] items-end gap-2">
            <BaseInput v-model="pick.nim" label="Peserta" as="select">
              <option value="">Pilih peserta</option>
              <option v-for="i in interns" :key="i.nim" :value="i.nim">{{ i.name }} ({{ i.nim }})</option>
            </BaseInput>
            <BaseInput v-model="pick.days" label="Hari" type="number" />
            <BaseButton variant="secondary" class="mb-px" @click="addOverride">Tambah</BaseButton>
          </div>
          <p v-if="errors.pick" class="mt-1 text-xs text-rose-600">{{ errors.pick }}</p>

          <ul v-if="overrideList.length" class="mt-3 divide-y divide-slate-100 rounded-xl ring-1 ring-slate-100">
            <li v-for="[nim, days] in overrideList" :key="nim" class="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm">
              <span class="min-w-0 truncate font-medium text-slate-800">{{ nameOf(nim) }}</span>
              <span class="flex shrink-0 items-center gap-3">
                <span class="font-semibold text-slate-700">{{ days }} hari</span>
                <button type="button" class="text-rose-500 hover:text-rose-700" aria-label="Hapus batas khusus" @click="removeOverride(nim)">
                  <Trash2 class="h-4 w-4" />
                </button>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="secondary" @click="open = false">Batal</BaseButton>
        <BaseButton :loading="saving" @click="save">Simpan</BaseButton>
      </template>
    </BaseModal>
  </template>
</template>
