<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { LogOut } from 'lucide-vue-next'
import InternHero from '../../components/InternHero.vue'
import BaseButton from '../../../../shared/components/ui/BaseButton.vue'
import AccordionList from '../../../../shared/components/ui/AccordionList.vue'
import MyDevices from '../../../device/components/MyDevices.vue'
import MyCertificate from '../../../certificate/components/MyCertificate.vue'
import { useProfileSections } from '../../composables/useProfileSections'

const router = useRouter()
const { auth, personal, internship, items, open } = useProfileSections()

const initial = computed(() => auth.user?.name?.charAt(0).toUpperCase() ?? '?')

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
      <p v-if="auth.user?.position" class="mt-0.5 text-xs text-white/70">{{ auth.user.position }}</p>
    </div>
  </InternHero>

  <div class="px-4 pb-6">
    <AccordionList v-model="open" :items="items" class="relative -mt-5">
      <template #item-personal>
        <dl class="divide-y divide-slate-100 rounded-xl bg-white ring-1 ring-slate-100">
          <div v-for="d in personal" :key="d.label" class="flex justify-between gap-4 px-4 py-3 text-sm">
            <dt class="shrink-0 text-slate-500">{{ d.label }}</dt>
            <dd class="min-w-0 break-words text-right font-medium text-slate-800">{{ d.value || '-' }}</dd>
          </div>
        </dl>
      </template>

      <template #item-internship>
        <dl class="divide-y divide-slate-100 rounded-xl bg-white ring-1 ring-slate-100">
          <div v-for="d in internship" :key="d.label" class="flex justify-between gap-4 px-4 py-3 text-sm">
            <dt class="shrink-0 text-slate-500">{{ d.label }}</dt>
            <dd class="min-w-0 break-words text-right font-medium text-slate-800">{{ d.value || '-' }}</dd>
          </div>
        </dl>
      </template>

      <template #item-certificate><MyCertificate /></template>
      <template #item-devices><MyDevices bare variant="mobile" /></template>
    </AccordionList>

    <BaseButton variant="secondary" block class="mt-6 !min-h-12 !text-rose-600" @click="logout">
      <LogOut class="h-4 w-4" /> Keluar
    </BaseButton>
  </div>
</template>
