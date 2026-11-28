import { ref } from 'vue'

const KEY = 'iams_layout_mode'

function initial() {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'mobile' || saved === 'desktop') return saved
  } catch {}
  return window.innerWidth >= 768 ? 'desktop' : 'mobile'
}

const mode = ref(initial())

export function useLayoutMode() {
  function setMode(m) {
    mode.value = m
    try {
      localStorage.setItem(KEY, m)
    } catch {}
  }
  return { mode, setMode }
}
