import { computed, ref } from 'vue'
import { deviceService } from '../services/deviceService'

// Module-level so the layout banner and the attendance button share one state
const device = ref(null)
const loaded = ref(false)
const busy = ref(false)
const error = ref('')

export function useDevice() {
  const deviceOk = computed(() => device.value?.status === 'Disetujui')
  const ready = computed(() => loaded.value && deviceOk.value)

  async function refresh() {
    loaded.value = false
    device.value = await deviceService.getMine()
    loaded.value = true
  }

  async function request() {
    busy.value = true
    error.value = ''
    try {
      await deviceService.request()
      await refresh()
    } catch (e) {
      error.value = e.message
    }
    busy.value = false
  }

  return { device, loaded, busy, error, deviceOk, ready, refresh, request }
}
