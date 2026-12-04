<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import Navbar from './components/Navbar.vue'
import { useSidebarCollapse } from './composables/useSidebarCollapse'

const route = useRoute()
const sidebarOpen = ref(false)
const { collapsed } = useSidebarCollapse()

watch(() => route.fullPath, () => (sidebarOpen.value = false))
watch(sidebarOpen, (v) => document.body.classList.toggle('overflow-hidden', v))
onBeforeUnmount(() => document.body.classList.remove('overflow-hidden'))
</script>

<template>
  <div class="min-h-dvh">
    <Sidebar collapsible :open="sidebarOpen" @close="sidebarOpen = false" />

    <div class="flex min-h-dvh flex-col transition-[padding] duration-200" :class="collapsed ? 'lg:pl-20' : 'lg:pl-64'">
      <Navbar @toggle-sidebar="sidebarOpen = !sidebarOpen" />
      <main class="page flex-1">
        <RouterView />
      </main>
    </div>
  </div>
</template>
