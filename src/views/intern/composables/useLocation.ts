import { computed, ref } from 'vue'
import { OFFICE } from '../config/office'
import { distanceMeters, getCurrentPosition } from '../../../shared/utils/geo'

const MOCK_KEY = 'iams_mock_location' // dev only: 'inside' | 'outside'

// Module-level so every page shares one location state
const result = ref(null) // { lat, lng, accuracy, distance, inside }
const locating = ref(false)
const error = ref('')

function mockPosition() {
  if (!import.meta.env.DEV) return null
  try {
    const mode = localStorage.getItem(MOCK_KEY)
    if (mode === 'inside') return { lat: OFFICE.lat, lng: OFFICE.lng, accuracy: 10 }
    if (mode === 'outside') return { lat: OFFICE.lat + 0.01, lng: OFFICE.lng, accuracy: 10 }
  } catch {}
  return null
}

const status = computed(() => {
  if (locating.value) return 'locating'
  if (error.value) return 'error'
  if (!result.value) return 'idle'
  return result.value.inside ? 'inside' : 'outside'
})

// Resolves to true when the position was read
async function refresh() {
  locating.value = true
  error.value = ''
  try {
    const pos: any = mockPosition() ?? (await getCurrentPosition())
    const distance = distanceMeters(OFFICE, pos)
    result.value = { ...pos, distance, inside: distance <= OFFICE.radius }
    return true
  } catch (e) {
    result.value = null
    error.value = e.message
    return false
  } finally {
    locating.value = false
  }
}

export function useLocation() {
  return { office: OFFICE, result, locating, error, status, refresh }
}
