import { ref } from 'vue'

export const toasts = ref([])

export const dismiss = (id) => {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}
