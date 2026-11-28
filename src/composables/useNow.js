import { onBeforeUnmount, ref } from 'vue'

export function useNow() {
  const now = ref(new Date())
  const timer = setInterval(() => (now.value = new Date()), 1000)
  onBeforeUnmount(() => clearInterval(timer))
  return now
}
