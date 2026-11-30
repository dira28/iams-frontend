import { computed, onMounted, ref } from 'vue'
import { myAttendanceService } from '../services/myAttendanceService'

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
  const today = ref(null)
  const report = ref(null)
  const history = ref([])
  const loading = ref(true)
  const acting = ref(false)
  const errorMsg = ref('')

  const checkedIn = computed(() => !!today.value)
  const checkedOut = computed(() => checkedIn.value && today.value.checkOut !== '-')
  const stage = computed(() => (!checkedIn.value ? 'in' : !checkedOut.value ? 'out' : 'done'))
  const locked = computed(() => stage.value === 'done' || acting.value || loading.value || cooldown.value > 0)

  async function load() {
    loading.value = true
    ;[today.value, report.value, history.value] = await Promise.all([
      myAttendanceService.getToday(),
      myAttendanceService.getTodayReport(),
      myAttendanceService.getHistory(),
    ])
    loading.value = false
  }

  // Returns 'locked' | 'need-report' | 'ok'
  async function submit() {
    if (locked.value) return 'locked'
    errorMsg.value = ''
    if (stage.value === 'out' && !report.value) return 'need-report'

    acting.value = true
    startCooldown()
    try {
      if (stage.value === 'in') await myAttendanceService.checkIn()
      else await myAttendanceService.checkOut()
      await load()
    } catch (e) {
      errorMsg.value = e.message
    }
    acting.value = false
    return 'ok'
  }

  onMounted(load)

  return { today, report, history, loading, acting, errorMsg, cooldown, stage, checkedOut, locked, load, submit }
}
