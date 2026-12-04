import { ref, watch } from 'vue'

const KEY = 'iams_sidebar_collapsed'

const read = () => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

// Module-level: dipakai bersama oleh Sidebar dan MainLayout
const collapsed = ref(read())
watch(collapsed, (v) => {
  try {
    localStorage.setItem(KEY, v ? '1' : '0')
  } catch {}
})

export function useSidebarCollapse() {
  const toggle = () => (collapsed.value = !collapsed.value)
  return { collapsed, toggle }
}
