<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from '../../../layouts/components/Sidebar.vue'
import Navbar from '../../../layouts/components/Navbar.vue'
import LayoutSwitch from '../components/LayoutSwitch.vue'
import DeviceNotice from '../../device/components/DeviceNotice.vue'
import { internMenus } from '../../../shared/config/menuData'

const route = useRoute()
const sidebarOpen = ref(false)

watch(() => route.fullPath, () => (sidebarOpen.value = false))
watch(sidebarOpen, (v) => document.body.classList.toggle('overflow-hidden', v))
onBeforeUnmount(() => document.body.classList.remove('overflow-hidden'))
</script>

<template>
  <div class="min-h-dvh">
    <Sidebar :open="sidebarOpen" :menus="internMenus" @close="sidebarOpen = false" />

    <div class="flex min-h-dvh flex-col lg:pl-64">
      <Navbar @toggle-sidebar="sidebarOpen = !sidebarOpen">
        <template #actions><LayoutSwitch /></template>
      </Navbar>
      <main class="page flex-1">
        <div class="mx-auto w-full max-w-6xl">
          <DeviceNotice class="mb-6" />
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>
