<script setup lang="ts">
import MyDevices from '../../device/components/MyDevices.vue'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { LogOut } from 'lucide-vue-next'
import PageHeader from '../../../shared/components/ui/PageHeader.vue'
import BaseCard from '../../../shared/components/ui/BaseCard.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import { useAuthStore } from '../../auth/store/auth'

const auth = useAuthStore()
const router = useRouter()

const initial = computed(() => auth.user?.name?.charAt(0).toUpperCase() ?? '?')

const details = computed(() => {
  const u = auth.user ?? {}
  return [
    { label: 'Nama', value: u.name },
    { label: 'NIM', value: u.nim },
    { label: 'Posisi', value: u.position },
    { label: 'Asal Sekolah', value: u.school },
    { label: 'Perusahaan', value: u.company },
    { label: 'Cabang', value: u.branch },
    { label: 'Lokasi', value: u.location },
    { label: 'Periode Magang', value: u.period },
  ]
})

function logout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <PageHeader title="Profil Saya" subtitle="Data dirimu selama periode magang" />

  <div class="grid gap-6 lg:grid-cols-3">
    <BaseCard>
      <div class="flex flex-col items-center text-center">
        <div class="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-brand-500 text-4xl font-bold text-white shadow-card">
          {{ initial }}
        </div>
        <h2 class="mt-4 text-lg font-bold text-slate-800">{{ auth.user?.name }}</h2>
        <span class="badge badge-info mt-2">{{ auth.roleLabel }}</span>
        <p class="mt-2 text-sm text-slate-500">{{ auth.user?.position ?? '-' }}</p>

        <BaseButton variant="secondary" block class="mt-6 !text-rose-600" @click="logout">
          <LogOut class="h-4 w-4" /> Keluar
        </BaseButton>
      </div>
    </BaseCard>

    <BaseCard title="Informasi Magang" class="lg:col-span-2">
      <dl class="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        <div v-for="d in details" :key="d.label">
          <dt class="text-xs text-slate-500">{{ d.label }}</dt>
          <dd class="mt-0.5 text-sm font-medium text-slate-800">{{ d.value || '-' }}</dd>
        </div>
      </dl>
    </BaseCard>
  </div>
  <MyDevices variant="desktop" />
</template>
