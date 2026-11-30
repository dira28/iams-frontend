<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ArrowUp, ArrowDown, Pencil, Trash2, Plus } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import BaseSwitch from '../../../shared/components/ui/BaseSwitch.vue'
import BaseCheckbox from '../../../shared/components/ui/BaseCheckbox.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import EmptyState from '../../../shared/components/ui/EmptyState.vue'
import { faqService } from '../services/faqService'
import { usePermission } from '../../settings/composables/usePermission'
import { usePagination } from '../../../shared/composables/usePagination'

const EMPTY_FORM = { question: '', answer: '', active: true }

const { can } = usePermission()
const canCreate = computed(() => can('faq', 'create'))
const canEdit = computed(() => can('faq', 'edit'))
const canDelete = computed(() => can('faq', 'delete'))

const items = ref([])
const loading = ref(true)
const saving = ref(false)
const showForm = ref(false)
const editingId = ref(null)
const form = reactive({ ...EMPTY_FORM })
const errors = reactive({ question: '', answer: '' })

const { page, pageSize, total, start, paged } = usePagination(items)

async function load() {
  items.value = await faqService.getAll()
  loading.value = false
}

function openForm(faq = null) {
  editingId.value = faq?.id ?? null
  Object.assign(form, faq ? { question: faq.question, answer: faq.answer, active: faq.active } : EMPTY_FORM)
  Object.assign(errors, { question: '', answer: '' })
  showForm.value = true
}

async function save() {
  errors.question = form.question.trim() ? '' : 'Pertanyaan wajib diisi'
  errors.answer = form.answer.trim() ? '' : 'Jawaban wajib diisi'
  if (errors.question || errors.answer) return

  saving.value = true
  const data = { question: form.question.trim(), answer: form.answer.trim(), active: form.active }
  if (editingId.value) await faqService.update(editingId.value, data)
  else await faqService.create(data)
  saving.value = false
  showForm.value = false
  await load()
}

async function remove(faq) {
  if (!confirm('Hapus FAQ ini?')) return
  await faqService.remove(faq.id)
  await load()
}

async function move(faq, dir) {
  await faqService.move(faq.id, dir)
  await load()
}

async function toggle(faq) {
  await faqService.update(faq.id, { active: !faq.active })
  await load()
}

onMounted(load)
</script>

<template>
  <PageHeader title="Management FAQ" subtitle="Pertanyaan dan jawaban yang tampil di aplikasi peserta">
    <template v-if="canCreate" #actions>
      <BaseButton @click="openForm()"><Plus class="h-4 w-4" /> Tambah FAQ</BaseButton>
    </template>
  </PageHeader>

  <EmptyState v-if="loading || !total" :loading="loading" text="Belum ada FAQ" />

  <template v-else>
    <ul class="space-y-3">
      <li
        v-for="(f, i) in paged"
        :key="f.id"
        class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-slate-100 sm:p-5"
        :class="!f.active && 'opacity-60'"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold text-slate-400">#{{ Number(start) + Number(i) + 1 }}</p>
            <p class="mt-0.5 font-semibold text-slate-800">{{ f.question }}</p>
            <p class="mt-2 text-sm text-slate-600">{{ f.answer }}</p>
          </div>

          <div class="flex shrink-0 flex-wrap items-center gap-1">
            <BaseSwitch v-if="canEdit" class="mr-2" :model-value="f.active" :label="f.active ? 'Nonaktifkan' : 'Aktifkan'" @update:model-value="toggle(f)" />
            <span v-else class="mr-2 text-xs font-semibold" :class="f.active ? 'text-emerald-600' : 'text-slate-400'">{{ f.active ? 'Aktif' : 'Nonaktif' }}</span>

            <template v-if="canEdit">
              <button class="btn btn-ghost !min-h-9 !px-2" aria-label="Naik" :disabled="start + i === 0" @click="move(f, -1)"><ArrowUp class="h-4 w-4" /></button>
              <button class="btn btn-ghost !min-h-9 !px-2" aria-label="Turun" :disabled="start + i === total - 1" @click="move(f, 1)"><ArrowDown class="h-4 w-4" /></button>
              <button class="btn btn-ghost !min-h-9 !px-2" aria-label="Edit" @click="openForm(f)"><Pencil class="h-4 w-4" /></button>
            </template>
            <button v-if="canDelete" class="btn btn-ghost !min-h-9 !px-2 !text-rose-600" aria-label="Hapus" @click="remove(f)"><Trash2 class="h-4 w-4" /></button>
          </div>
        </div>
      </li>
    </ul>

    <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-5" />
  </template>

  <BaseModal v-model="showForm" :title="editingId ? 'Edit FAQ' : 'Tambah FAQ'">
    <div class="space-y-4">
      <BaseInput v-model="form.question" label="Pertanyaan" :error="errors.question" />
      <div>
        <label class="field-label">Jawaban</label>
        <textarea v-model="form.answer" rows="4" class="input !py-3" :class="errors.answer && 'input-error'" />
        <p v-if="errors.answer" class="mt-1 text-xs text-rose-600">{{ errors.answer }}</p>
      </div>
      <BaseCheckbox v-model="form.active" label="Tampilkan di aplikasi" />
    </div>
    <template #footer>
      <BaseButton variant="secondary" @click="showForm = false">Batal</BaseButton>
      <BaseButton :loading="saving" @click="save">Simpan</BaseButton>
    </template>
  </BaseModal>
</template>
