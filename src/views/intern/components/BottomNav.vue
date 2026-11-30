<script setup lang="ts">
import { internMenus } from '../../../shared/config/menuData'
</script>

<template>
  <nav class="bottom-nav">
    <RouterLink
      v-for="menu in internMenus"
      :key="menu.to"
      :to="menu.to"
      class="bottom-nav-item"
      :active-class="menu.exact ? '' : 'bottom-nav-item-active'"
      exact-active-class="bottom-nav-item-active"
    >
      <span class="bottom-nav-icon"><component :is="menu.icon" class="h-5 w-5" /></span>
      {{ menu.label }}
    </RouterLink>
  </nav>
</template>
