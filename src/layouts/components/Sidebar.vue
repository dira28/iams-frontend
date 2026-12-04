<script setup lang="ts">
import MenuBadge from '../../views/notification/components/MenuBadge.vue'
import { useMenuBadges } from '../../views/notification/composables/useMenuBadges'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { PropType } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronDown, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-vue-next'
import { webMenus } from '../../shared/config/menuData'
import { useAuthStore } from '../../views/auth/store/auth'
import { usePermission } from '../../views/settings/composables/usePermission'
import { useSidebarCollapse } from '../composables/useSidebarCollapse'

// collapsible: hanya MainLayout (web admin) yang menyediakan tombol perkecil
const props = defineProps({ open: Boolean, menus: Array as PropType<any[]>, collapsible: Boolean })
const emit = defineEmits(['close'])

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const { canAny } = usePermission()
const { collapsed, toggle } = useSidebarCollapse()

const list = computed(() => props.menus ?? webMenus.filter((m) => !m.menu || canAny(m.menu)))
// Mode ikon hanya berlaku di layar lebar; di HP sidebar tetap drawer penuh
const mini = computed(() => props.collapsible && collapsed.value)

function logout() {
  emit('close')
  auth.logout()
  router.push('/login')
}

const { countFor } = useMenuBadges()

// ---------- Menu grup (dropdown) ----------
const openGroups = ref<Record<string, boolean>>({})
const isGroupActive = (menu: any) => route.path.startsWith(menu.to)
const isOpen = (menu: any) => !!openGroups.value[menu.to]
const toggleGroup = (menu: any) => {
  openGroups.value[menu.to] = !isOpen(menu)
}

// Grup yang berisi halaman aktif selalu terbuka
watch(
  () => route.path,
  () => {
    for (const m of list.value) if (m.children?.length && isGroupActive(m)) openGroups.value[m.to] = true
  },
  { immediate: true },
)

// ---------- Tooltip nama menu saat mode ikon ----------
// Digambar lewat Teleport karena nav punya overflow dan aside punya transform,
// jadi tooltip biasa akan terpotong.
const tip = ref<{ label: string; x: number; y: number } | null>(null)
const isDesktop = () => window.matchMedia('(min-width: 1024px)').matches

function showTip(e: Event, label: string) {
  if (!mini.value || !isDesktop() || flyout.value) return
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  tip.value = { label, x: r.right + 12, y: r.top + r.height / 2 }
}
const hideTip = () => {
  tip.value = null
}
const tipLabel = (menu: { to: string; label: string }) => {
  const n = countFor(menu.to)
  return n > 0 ? `${menu.label} (${n})` : menu.label
}

// ---------- Daftar sub-menu mengambang saat mode ikon ----------
const flyout = ref<{ menu: any; x: number; y: number } | null>(null)
const closeFlyout = () => {
  flyout.value = null
}

function onGroupClick(e: MouseEvent, menu: any) {
  if (!(mini.value && isDesktop())) return toggleGroup(menu)

  hideTip()
  if (flyout.value?.menu.to === menu.to) return closeFlyout()
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  flyout.value = { menu, x: r.right + 12, y: r.top }
}

function onPointerDown(e: PointerEvent) {
  if (!flyout.value) return
  const el = e.target as HTMLElement
  if (el.closest('[data-flyout]') || el.closest('[data-flyout-trigger]')) return
  closeFlyout()
}
const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') closeFlyout()
}

watch(mini, closeFlyout)
onMounted(() => {
  document.addEventListener('pointerdown', onPointerDown)
  document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown)
  document.removeEventListener('keydown', onKeydown)
})

function onNavClick() {
  hideTip()
  closeFlyout()
  emit('close')
}
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
    @click="emit('close')"
  />

  <aside
    class="sidebar transition-[width,transform]"
    :class="[open ? 'translate-x-0' : 'max-lg:-translate-x-full', mini && 'lg:!w-20']"
  >
    <div
      class="flex h-16 shrink-0 items-center gap-2 border-b border-slate-100 px-6"
      :class="mini && 'lg:h-auto lg:flex-col lg:justify-center lg:gap-2 lg:px-0 lg:py-3'"
    >
      <div
        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white"
        @mouseenter="showTip($event, 'IAMS')"
        @mouseleave="hideTip"
      >
        I
      </div>
      <span class="text-lg font-bold text-slate-800" :class="mini && 'lg:hidden'">IAMS</span>

      <button
        v-if="collapsible"
        type="button"
        class="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 max-lg:hidden"
        :class="mini && 'lg:ml-0'"
        :aria-label="mini ? 'Perbesar menu' : 'Perkecil menu'"
        @mouseenter="showTip($event, mini ? 'Perbesar menu' : 'Perkecil menu')"
        @mouseleave="hideTip"
        @focus="showTip($event, mini ? 'Perbesar menu' : 'Perkecil menu')"
        @blur="hideTip"
        @click="hideTip(); toggle()"
      >
        <component :is="mini ? PanelLeftOpen : PanelLeftClose" class="h-5 w-5" />
      </button>
    </div>

    <nav class="flex-1 space-y-1 overflow-y-auto p-4" :class="mini && 'lg:px-3'" @scroll="hideTip">
      <template v-for="menu in list" :key="menu.to">
        <!-- Menu dengan sub-menu -->
        <div v-if="menu.children?.length">
          <button
            type="button"
            class="nav-link w-full"
            :class="[mini && 'lg:justify-center lg:px-0', isGroupActive(menu) && '!text-brand-700']"
            :aria-expanded="isOpen(menu)"
            data-flyout-trigger
            @mouseenter="showTip($event, menu.label)"
            @mouseleave="hideTip"
            @click="onGroupClick($event, menu)"
          >
            <component :is="menu.icon" class="h-5 w-5 shrink-0" />
            <span class="flex-1 truncate text-left" :class="mini && 'lg:hidden'">{{ menu.label }}</span>
            <ChevronDown
              class="h-4 w-4 shrink-0 transition-transform duration-200"
              :class="[isOpen(menu) && 'rotate-180', mini && 'lg:hidden']"
            />
          </button>

          <div
            v-show="isOpen(menu)"
            class="ml-5 mt-1 space-y-0.5 border-l border-slate-200 pl-3"
            :class="mini && 'lg:hidden'"
          >
            <RouterLink
              v-for="child in menu.children"
              :key="child.to"
              :to="child.to"
              class="block rounded-lg px-3 py-2 text-sm text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
              active-class="!bg-brand-50 !font-semibold !text-brand-700"
              @click="onNavClick"
            >
              {{ child.label }}
            </RouterLink>
          </div>
        </div>

        <!-- Menu biasa -->
        <RouterLink
          v-else
          :to="menu.to"
          class="nav-link"
          :class="mini && 'lg:justify-center lg:px-0'"
          :active-class="menu.exact ? '' : 'nav-link-active'"
          exact-active-class="nav-link-active"
          @mouseenter="showTip($event, tipLabel(menu))"
          @mouseleave="hideTip"
          @focus="showTip($event, tipLabel(menu))"
          @blur="hideTip"
          @click="onNavClick"
        >
          <span class="relative flex shrink-0">
            <component :is="menu.icon" class="h-5 w-5" />
            <span
              v-if="mini && countFor(menu.to) > 0"
              class="absolute -right-1 -top-1 hidden h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white lg:block"
            />
          </span>
          <span class="truncate" :class="mini && 'lg:hidden'">{{ menu.label }}</span>
          <span class="contents" :class="mini && 'lg:hidden'"><MenuBadge :count="countFor(menu.to)" /></span>
        </RouterLink>
      </template>
    </nav>

    <div class="shrink-0 space-y-1 border-t border-slate-100 p-4" :class="mini && 'lg:px-3'">
      <button
        class="nav-link w-full"
        :class="mini && 'lg:justify-center lg:px-0'"
        @mouseenter="showTip($event, 'Keluar')"
        @mouseleave="hideTip"
        @focus="showTip($event, 'Keluar')"
        @blur="hideTip"
        @click="hideTip(); logout()"
      >
        <LogOut class="h-5 w-5 shrink-0" />
        <span :class="mini && 'lg:hidden'">Keluar</span>
      </button>
    </div>
  </aside>

  <Teleport to="body">
    <div
      v-if="tip"
      class="pointer-events-none fixed z-[100] -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white shadow-lg"
      :style="{ left: tip.x + 'px', top: tip.y + 'px' }"
      role="tooltip"
    >
      <span class="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 bg-slate-900" />
      {{ tip.label }}
    </div>

    <div
      v-if="flyout"
      data-flyout
      class="fixed z-[100] min-w-44 rounded-xl bg-white p-1.5 shadow-xl ring-1 ring-slate-200"
      :style="{ left: flyout.x + 'px', top: flyout.y + 'px' }"
      role="menu"
    >
      <p class="px-3 pb-1 pt-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">{{ flyout.menu.label }}</p>
      <RouterLink
        v-for="child in flyout.menu.children"
        :key="child.to"
        :to="child.to"
        class="block rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50"
        active-class="!bg-brand-50 !font-semibold !text-brand-700"
        role="menuitem"
        @click="onNavClick"
      >
        {{ child.label }}
      </RouterLink>
    </div>
  </Teleport>
</template>
