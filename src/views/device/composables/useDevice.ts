import { computed, ref } from 'vue'
import { deviceService } from '../services/deviceService'

// Module-level so the layout banner and the attendance button share one state
const device = ref(null) // pengajuan untuk perangkat yang sedang dipakai
const myDevices = ref([]) // semua perangkat milik peserta
const maxDevices = ref(deviceService.getMaxDevices())
const loaded = ref(false)
const busy = ref(false)
const error = ref('')

export function useDevice() {
  const deviceOk = computed(() => device.value?.status === 'Disetujui')
  const ready = computed(() => loaded.value && deviceOk.value)
  // Perangkat yang ditolak tidak dihitung ke batas
  const used = computed(() => myDevices.value.filter((d) => d.status !== 'Ditolak').length)
  const limitReached = computed(() => used.value >= maxDevices.value)
  // Akun sudah punya perangkat lain, tapi perangkat yang dipakai sekarang belum diajukan
  const isNewDevice = computed(() => loaded.value && !device.value && myDevices.value.length > 0)
  const thisDevice = deviceService.describeThis()
  const thisDeviceId = deviceService.currentDeviceId()

  async function refresh() {
    loaded.value = false
    maxDevices.value = deviceService.getMaxDevices()
    ;[device.value, myDevices.value] = await Promise.all([deviceService.getMine(), deviceService.getMyDevices()])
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

  return {
    device, myDevices, maxDevices, used, limitReached, loaded, busy, error,
    deviceOk, ready, isNewDevice, thisDevice, thisDeviceId, refresh, request,
  }
}
