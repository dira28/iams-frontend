import { computed, ref, watch } from 'vue'

export function usePagination(source, { pageSize: initialSize = 10 } = {}) {
  const page = ref(1)
  const pageSize = ref(initialSize)

  const total = computed(() => source.value.length)
  const start = computed(() => (page.value - 1) * pageSize.value)
  const paged = computed(() => source.value.slice(start.value, start.value + pageSize.value))

  const reset = () => (page.value = 1)

  watch(total, () => {
    const last = Math.max(1, Math.ceil(total.value / pageSize.value))
    if (page.value > last) page.value = last
  })
  watch(pageSize, reset)

  return { page, pageSize, total, start, paged, reset }
}
