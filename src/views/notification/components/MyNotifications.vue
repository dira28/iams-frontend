<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { CheckCheck, ExternalLink } from 'lucide-vue-next'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BasePagination from '../../../shared/components/ui/BasePagination.vue'
import EmptyState from '../../../shared/components/ui/EmptyState.vue'
import { notificationService } from '../services/notificationService'
import { refreshBadges } from '../composables/useMenuBadges'
import { usePagination } from '../../../shared/composables/usePagination'
import { formatDateTime } from '../../../shared/utils/datetime'
import type { MyNotification, NotificationType } from '../types'

const TYPES: Record<NotificationType, { label: string; cls: string }> = {
  account: { label: 'Akun', cls: 'bg-emerald-50 text-emerald-700' },
  device: { label: 'Device', cls: 'bg-sky-50 text-sky-700' },
  leave: { label: 'Izin', cls: 'bg-amber-50 text-amber-700' },
  reminder: { label: 'Pengingat', cls: 'bg-violet-50 text-violet-700' },
  info: { label: 'Info', cls: 'bg-slate-100 text-slate-600' },
}

const items = ref<MyNotification[]>([])
const loading = ref(true)

const unread = computed(() => items.value.filter((i) => !i.read).length)
const { page, pageSize, total, paged } = usePagination(items, { pageSize: 10 })

// Link yang diawali "/" dibuka di dalam aplikasi, selain itu di tab baru
const isInternal = (link: string) => link.startsWith('/') && !link.startsWith('//')

async function load() {
  items.value = await notificationService.getMine()
  loading.value = false
}

async function markRead(n: MyNotification) {
  if (n.read) return
  n.read = true
  await notificationService.markRead(n.id)
}

async function markAll() {
  await notificationService.markAllRead()
  items.value = items.value.map((i) => ({ ...i, read: true }))
}

onMounted(load)
</script>

<template>
  <div>
    <div class="mb-4 flex items-center justify-between gap-3">
      <p class="text-sm text-slate-500">
        <template v-if="unread"><b class="text-slate-800">{{ unread }}</b> belum dibaca</template>
        <template v-else>Semua sudah dibaca</template>
      </p>
      <BaseButton variant="secondary" size="sm" :disabled="!unread" @click="markAll"><CheckCheck class="h-4 w-4" /> Tandai semua dibaca</BaseButton>
    </div>

    <EmptyState v-if="loading || !total" :loading="loading" text="Belum ada notifikasi" />

    <template v-else>
      <ul class="space-y-3">
        <li
          v-for="n in paged"
          :key="n.id"
          class="relative cursor-pointer rounded-2xl p-4 shadow-card ring-1 transition hover:shadow-md sm:p-5"
          :class="n.read ? 'bg-white ring-slate-100' : 'bg-brand-50/40 ring-brand-200'"
          @click="markRead(n)"
        >
          <span v-if="!n.read" class="absolute right-4 top-4 h-2.5 w-2.5 rounded-full bg-brand-600 ring-4 ring-brand-100" aria-label="Belum dibaca" />

          <div class="flex flex-wrap items-center gap-x-3 gap-y-1 pr-6">
            <span class="rounded-full px-2.5 py-1 text-xs font-semibold" :class="TYPES[n.type].cls">{{ TYPES[n.type].label }}</span>
            <p class="font-semibold text-slate-800">{{ n.title }}</p>
          </div>
          <p class="mt-2 text-sm text-slate-600">{{ n.message }}</p>

          <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs text-slate-400">{{ formatDateTime(n.createdAt, { year: true }) }}</span>

            <RouterLink
              v-if="n.link && isInternal(n.link)"
              :to="n.link"
              class="btn btn-secondary btn-sm"
              @click.stop="markRead(n)"
            >
              Buka <ExternalLink class="h-4 w-4" />
            </RouterLink>
            <a
              v-else-if="n.link"
              :href="n.link"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-secondary btn-sm"
              @click.stop="markRead(n)"
            >
              Buka <ExternalLink class="h-4 w-4" />
            </a>
          </div>
        </li>
      </ul>

      <BasePagination v-model:page="page" v-model:page-size="pageSize" :total="total" class="mt-5" />
    </template>
  </div>
</template>
