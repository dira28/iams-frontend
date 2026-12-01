<script setup lang="ts">
import MyDevices from '../../../device/components/MyDevices.vue'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { LogOut } from 'lucide-vue-next'
import InternHero from '../../components/InternHero.vue'
import BaseButton from '../../../../shared/components/ui/BaseButton.vue'
import { useAuthStore } from '../../../auth/store/auth'

const auth = useAuthStore()
const router = useRouter()

const initial = computed(() => auth.user?.name?.charAt(0).toUpperCase() ?? '?')

const details = computed(() => {
  const u = auth.user ?? {}
  return [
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
  <InternHero>
    <div class="flex flex-col items-center text-center">
      <div class="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 text-3xl font-bold ring-4 ring-white/30">
        {{ initial }}
      </div>
      <h1 class="mt-3 text-xl font-bold">{{ auth.user?.name }}</h1>
      <p class="text-sm text-white/80">{{ auth.roleLabel }}</p>
    </div>
  </InternHero>

  <div class="px-4 pb-6">
    <dl class="m-card relative -mt-5 divide-y divide-slate-100">
      <div v-for="d in details" :key="d.label" class="flex justify-between gap-4 px-4 py-3.5 text-sm">
        <dt class="text-slate-500">{{ d.label }}</dt>
        <dd class="text-right font-medium text-slate-800">{{ d.value || '-' }}</dd>
      </div>
    </dl>

    <BaseButton variant="secondary" block class="mt-6 !text-rose-600" @click="logout">
      <LogOut class="h-4 w-4" /> Keluar
    </BaseButton>
  </div>
  <MyDevices variant="mobile" />
</template>
