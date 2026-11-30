import { computed, onMounted, ref } from 'vue'
import { myAttendanceService } from '../services/myAttendanceService'
import { useDevice } from '../../device/composables/useDevice'
import { useLocation } from './useLocation'

const COOLDOWN = 5 // seconds

// Module-level so the cooldown survives layout switches
const cooldown = ref(0)
let cooldownTimer

function startCooldown() {
  clearInterval(cooldownTimer)
  cooldown.value = COOLDOWN
  cooldownTimer = setInterval(() => {
    cooldown.value -= 1
    if (cooldown.value <= 0) clearInterval(cooldownTimer)
  }, 1000)
}

export function useAttendance() {
  const { ready: deviceReady, refresh: refreshDevice } = useDevice()
  const { result: location, locating, error: locationError, refresh: refreshLocation } = useLocation()

  const today = ref(null)
  const report = ref(null)
  const history = ref([])
  const loading = ref(true)
  const acting = ref(false)
  const errorMsg = ref('')

  const checkedIn = computed(() => !!today.value)
  const checkedOut = computed(() => checkedIn.value && today.value.checkOut !== '-')
  const stage = computed(() => (!checkedIn.value ? 'in' : !checkedOut.value ? 'out' : 'done'))
  const locked = computed(
    () =>
      stage.value === 'done' ||
      acting.value ||
      loading.value ||
      locating.value ||
      cooldown.value > 0 ||
      !deviceReady.value,
  )

  async function load() {
    loading.value = true
    ;[today.value, report.value, history.value] = await Promise.all([
      myAttendanceService.getToday(),
      myAttendanceService.getTodayReport(),
      myAttendanceService.getHistory(),
      refreshDevice(),
    ])
    loading.value = false
  }

  // Returns 'locked' | 'need-report' | 'location-error' | 'need-photo' | 'ok'
  // Call again with the live photo after 'need-photo'
  async function submit(photo = null) {
    if (locked.value) return 'locked'
    errorMsg.value = ''
    if (stage.value === 'out' && !report.value) return 'need-report'

    if (!photo && !(await refreshLocation())) {
      errorMsg.value = locationError.value
      return 'location-error'
    }

    const { inside, distance } = location.value
    if (!inside && !photo) return 'need-photo'
    const evidence = { inside, distance, photo: inside ? null : photo }

    acting.value = true
    startCooldown()
    try {
      if (stage.value === 'in') await myAttendanceService.checkIn(evidence)
      else await myAttendanceService.checkOut(evidence)
      await load()
    } catch (e) {
      errorMsg.value = e.message
    }
    acting.value = false
    return 'ok'
  }

  onMounted(load)

  return {
    today, report, history, loading, acting, errorMsg, cooldown, locating, location,
    stage, checkedOut, locked, load, submit,
  }
}
