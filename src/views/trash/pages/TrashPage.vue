<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Info, RotateCcw, Search, Trash2 } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import FilterChips from '../../../shared/components/ui/FilterChips.vue'
import EmptyState from '../../../shared/components/ui/EmptyState.vue'
import DataTable from '../../../shared/components/ui/DataTable.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import { TRASH_SOURCES, sourceByKey } from '../services/trashService'
import type { TrashItem } from '../services/trashService'
import { usePermission } from '../../settings/composables/usePermission'
import { usePagination } from '../../../shared/composables/usePagination'
import { useToast } from '../../../shared/composables/useToast'
import { formatDateTime } from '../../../shared/utils/datetime'

type Row = TrashItem & { rawId: string | number; sourceKey: string; sourceLabel: string; menu: string }

const COLUMNS = [
  { key: 'title', label: 'Data' },
  { key: 'sourceLabel', label: 'Jenis' },
  { key: 'deletedAt', label: 'Dihapus' },
  { key: 'actions', label: 'Aksi' },
]

const { can } = usePermission()
const toast = useToast()

const items = ref<Row[]>([])
const loading = ref(true)
const busy = ref(false)
const filter = ref('')
const search = ref('')
const purging = ref<Row | null>(null)
const showPurge = ref(false)

const visibleSources = computed(() => TRASH_SOURCES.filter((s) => can(s.menu, 'view')))
const countOf = (key: string) => items.value.filter((i) => i.sourceKey === key).length

const chips = computed(() => [
  { value: '', label: `Semua (${items.value.length})` },
  ...visibleSources.value
    .filter((s) => countOf(s.key) > 0)
    .map((s) => ({ value: s.key, label: `${s.label} (${countOf(s.key)})` })),
])

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter(
    (i) =>
      (!filter.value || i.sourceKey === filter.value) &&
      (!q || `${i.title} ${i.subtitle} ${i.sourceLabel}`.toLowerCase().includes(q)),
  )
})

const { page, pageSize, total, paged, reset } = usePagination(filtered, { pageSize: 10 })
watch([filter, search], reset)

async function load() {
  loading.value = true
  const lists = await Promise.all(
    visibleSources.value.map(async (s) =>
      (await s.list()).map<Row>((i) => ({
        ...i,
        id: `${s.key}:${i.id}`,
        rawId: i.id,
        sourceKey: s.key,
        sourceLabel: s.label,
        menu: s.menu,
      })),
    ),
  )
  items.value = lists.flat().sort((a, b) => b.deletedAt.localeCompare(a.deletedAt))
  if (filter.value && !countOf(filter.value)) filter.value = ''
  loading.value = false
}

async function restore(row: Row) {
  busy.value = true
  try {
    await sourceByKey(row.sourceKey).restore(row.rawId)
    toast.success(`${row.title} dipulihkan`)
    await load()
  } catch (e) {
    toast.danger(e instanceof Error ? e.message : 'Gagal memulihkan data')
  } finally {
    busy.value = false
  }
}

function askPurge(row: Row) {
  purging.value = row
  showPurge.value = true
}

async function confirmPurge() {
  if (!purging.value) return
  const row = purging.value
  busy.value = true
  try {
    await sourceByKey(row.sourceKey).purge(row.rawId)
    showPurge.value = false
    toast.danger(`${row.title} dihapus permanen`)
    await load()
  } catch (e) {
    toast.danger(e instanceof Error ? e.message : 'Gagal menghapus data')
    showPurge.value = false
  } finally {
    busy.value = false
  }
}

onMounted(load)
</script>

<template>
  <PageHeader title="Data Terhapus" subtitle="Data yang dihapus disimpan di sini. Pulihkan kalau terhapus tidak sengaja" />

  <EmptyState v-if="!visibleSources.length" text="Kamu tidak punya akses ke data terhapus." />

  <template v-else>
    <div class="mb-5 flex items-start gap-3 rounded-2xl bg-sky-50 p-4 text-sm text-sky-800 ring-1 ring-sky-100">
      <Info class="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        Data yang kamu hapus dari Master Data, FAQ, dan Kelola User masuk ke sini dulu. <b>Pulihkan</b> mengembalikannya seperti semula,
        sedangkan <b>Hapus permanen</b> menghilangkannya selamanya dan tidak bisa dibatalkan.
      </p>
    </div>

    <div class="card p-4 sm:p-5">
      <div class="mb-4 space-y-3">
        <FilterChips v-model="filter" :options="chips" />
        <div class="relative max-w-md">
          <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input v-model="search" class="input !pl-10" placeholder="Cari data terhapus..." />
        </div>
      </div>

      <DataTable :columns="COLUMNS" :rows="paged" :loading="loading" empty-text="Tidak ada data terhapus">
        <template #cell-title="{ row }">
          <p class="font-semibold text-slate-800">{{ row.title }}</p>
          <p v-if="row.subtitle" class="max-w-md truncate text-xs text-slate-500" :title="row.subtitle">{{ row.subtitle }}</p>
        </template>

        <template #cell-sourceLabel="{ value }">
          <span class="whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{{ value }}</span>
        </template>

        <template #cell-deletedAt="{ value }">
          <span class="whitespace-nowrap text-sm text-slate-600">{{ formatDateTime(value, { year: true }) }}</span>
        </template>

        <template #cell-actions="{ row }">
          <span class="inline-flex gap-1">
            <BaseButton v-if="can(row.menu, 'edit')" variant="secondary" size="sm" :disabled="busy" @click="restore(row)">
              <RotateCcw class="h-4 w-4" /> Pulihkan
            </BaseButton>
            <BaseButton v-if="can(row.menu, 'delete')" variant="ghost" size="sm" class="!text-rose-600" :disabled="busy" @click="askPurge(row)">
              <Trash2 class="h-4 w-4" /> Hapus permanen
            </BaseButton>
            <span v-if="!can(row.menu, 'edit') && !can(row.menu, 'delete')" class="text-slate-300">-</span>
          </span>
        </template>
      </DataTable>

      <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-4" />
    </div>
  </template>

  <BaseModal v-model="showPurge" title="Hapus permanen?">
    <p class="text-sm text-slate-600">
      <strong>{{ purging?.title }}</strong> ({{ purging?.sourceLabel }}) akan dihapus selamanya.
    </p>
    <p class="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">Tindakan ini tidak bisa dibatalkan.</p>
    <template #footer>
      <BaseButton variant="secondary" @click="showPurge = false">Batal</BaseButton>
      <BaseButton variant="danger" :loading="busy" @click="confirmPurge">Hapus permanen</BaseButton>
    </template>
  </BaseModal>
</template>
