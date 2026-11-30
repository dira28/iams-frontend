<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import ListEditor from './ListEditor.vue'
import { useAuthStore } from '../../auth/store/auth'
import { myAttendanceService } from '../services/myAttendanceService'
import { DEFAULT_ENVIRONMENT } from '../../report/utils/report'
import { formatDateLong, toISODate } from '../../../shared/utils/format'

const props = defineProps({ existing: Object })
const emit = defineEmits(['saved'])
const open = defineModel({ type: Boolean, default: false })

const auth = useAuthStore()
const saving = ref(false)
const error = ref('')

const form = reactive({ activities: [''], obstacles: '', solution: '', environment: [...DEFAULT_ENVIRONMENT] })

// Isi form setiap kali dibuka (kosong, atau data laporan hari ini kalau mau diubah)
watch(open, (v) => {
  if (!v) return
  const r = props.existing
  error.value = ''
  form.activities = r?.activities?.length ? [...r.activities] : ['']
  form.obstacles = r?.obstacles && r.obstacles !== '-' ? r.obstacles : ''
  form.solution = r?.solution && r.solution !== '-' ? r.solution : ''
  form.environment = r?.environment?.length ? [...r.environment] : [...DEFAULT_ENVIRONMENT]
})

const clean = (arr) => arr.map((s) => s.trim()).filter(Boolean)

async function save() {
  const activities = clean(form.activities)
  if (!activities.length) {
    error.value = 'Isi minimal satu kegiatan'
    return
  }
  saving.value = true
  await myAttendanceService.saveReport({
    activities,
    obstacles: form.obstacles.trim(),
    solution: form.solution.trim(),
    environment: clean(form.environment),
  })
  saving.value = false
  open.value = false
  emit('saved')
}
</script>

<template>
  <BaseModal v-model="open" title="Laporan Aktivitas">
    <div class="space-y-5">
      <div class="rounded-xl bg-slate-50 p-3.5 text-sm">
        <p class="font-semibold text-slate-800">Report {{ formatDateLong(toISODate()) }}</p>
        <p class="text-slate-500">{{ auth.user?.name }} - {{ auth.user?.position ?? '-' }}</p>
      </div>

      <div>
        <label class="field-label">A. Hasil Kegiatan</label>
        <ListEditor v-model="form.activities" placeholder="Contoh: Membuat laporan harian" add-label="Tambah kegiatan" />
        <p v-if="error" class="mt-1 text-xs text-rose-600">{{ error }}</p>
      </div>

      <div>
        <label class="field-label">B. Kendala</label>
        <textarea v-model="form.obstacles" rows="2" class="input !py-3" placeholder="Kosongkan jika tidak ada kendala" />
      </div>

      <div>
        <label class="field-label">C. Solusi</label>
        <textarea v-model="form.solution" rows="2" class="input !py-3" placeholder="Kosongkan jika tidak ada kendala" />
      </div>

      <div>
        <label class="field-label">D. Kepedulian Lingkungan</label>
        <ListEditor v-model="form.environment" placeholder="Contoh: Membuang sampah pada tempatnya" add-label="Tambah poin" />
      </div>
    </div>

    <template #footer>
      <BaseButton variant="secondary" @click="open = false">Batal</BaseButton>
      <BaseButton :loading="saving" @click="save">Simpan Laporan</BaseButton>
    </template>
  </BaseModal>
</template>
