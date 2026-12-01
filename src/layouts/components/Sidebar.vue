<script setup lang="ts">
import MenuBadge from '../../views/notification/components/MenuBadge.vue'
import { useMenuBadges } from '../../views/notification/composables/useMenuBadges'
import { computed } from 'vue'
import type { PropType } from 'vue'
import { useRouter } from 'vue-router'
import { LogOut } from 'lucide-vue-next'
import { webMenus } from '../../shared/config/menuData'
import { useAuthStore } from '../../views/auth/store/auth'
import { usePermission } from '../../views/settings/composables/usePermission'

const props = defineProps({ open: Boolean, menus: Array as PropType<any[]> })
const emit = defineEmits(['close'])

const auth = useAuthStore()
const router = useRouter()
const { canAny } = usePermission()

const list = computed(() => props.menus ?? webMenus.filter((m) => !m.menu || canAny(m.menu)))

function logout() {
  emit('close')
  auth.logout()
  router.push('/login')
}

const { countFor } = useMenuBadges()
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
    @click="emit('close')"
  />

  <aside class="sidebar" :class="open ? 'translate-x-0' : 'max-lg:-translate-x-full'">
    <div class="flex h-16 shrink-0 items-center gap-2 border-b border-slate-100 px-6">
      <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">I</div>
      <span class="text-lg font-bold text-slate-800">IAMS</span>
    </div>

    <nav class="flex-1 space-y-1 overflow-y-auto p-4">
      <RouterLink
        v-for="menu in list"
        :key="menu.to"
        :to="menu.to"
        class="nav-link"
        :active-class="menu.exact ? '' : 'nav-link-active'"
        exact-active-class="nav-link-active"
        @click="emit('close')"
      >
        <component :is="menu.icon" class="h-5 w-5" />
        <span class="truncate">{{ menu.label }}</span>
        <MenuBadge :count="countFor(menu.to)" />
      </RouterLink>
    </nav>

    <div class="shrink-0 border-t border-slate-100 p-4">
      <button class="nav-link w-full" @click="logout">
        <LogOut class="h-5 w-5" />
        Keluar
      </button>
    </div>
  </aside>
</template>
