import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { myAttendanceService } from '../services/myAttendanceService'

const COOLDOWN = 5 // detik

// Dibuat di luar fungsi agar jeda tetap berlaku walau ganti layout/halaman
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

// Logic absen yang dipakai bersama oleh layout mobile dan desktop
export function useAttendance() {
  const today = ref(null)
  const report = ref(null)
  const history = ref([])
  const loading = ref(true)
  const acting = ref(false)
  const errorMsg = ref('')

  const checkedIn = computed(() => !!today.value)
  const checkedOut = computed(() => !!today.value && today.value.checkOut !== '-')
  const stage = computed(() => (!checkedIn.value ? 'in' : !checkedOut.value ? 'out' : 'done'))
  const locked = computed(() => stage.value === 'done' || acting.value || loading.value || cooldown.value > 0)

  const duration = computed(() => {
    if (!checkedOut.value) return '-'
    const [h1, m1] = today.value.checkIn.split(':').map(Number)
    const [h2, m2] = today.value.checkOut.split(':').map(Number)
    const mins = h2 * 60 + m2 - (h1 * 60 + m1)
    return mins > 0 ? `${Math.floor(mins / 60)}j ${mins % 60}m` : '-'
  })

  async function load() {
    loading.value = true
    ;[today.value, report.value, history.value] = await Promise.all([
      myAttendanceService.getToday(),
      myAttendanceService.getTodayReport(),
      myAttendanceService.getHistory(),
    ])
    loading.value = false
  }

  // Hasil: 'locked' | 'need-report' | 'ok'
  async function submit() {
    if (locked.value) return 'locked'
    errorMsg.value = ''
    if (stage.value === 'out' && !report.value) return 'need-report' // wajib lapor dulu sebelum pulang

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
  onBeforeUnmount(() => {})

  return { today, report, history, loading, acting, errorMsg, cooldown, stage, checkedOut, duration, locked, load, submit }
}
