import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { registrationService } from '../../users/services/registrationService'
import { deviceService } from '../../device/services/deviceService'
import { leaveService } from '../../leave/services/leaveService'
import { notificationService } from '../services/notificationService'
import { useAuthStore } from '../../auth/store/auth'
import { usePermission } from '../../settings/composables/usePermission'

const POLL_MS = 15000

// Module-level: dipakai bersama oleh Sidebar dan halaman yang memanggil refreshBadges()
const counts = ref({ users: 0, approvalDevice: 0, approvalLeave: 0, notifications: 0 })
let timer: any = null
let owners = 0

// Hitung ulang jumlah pengajuan yang menunggu (hanya untuk menu yang boleh diakses role ini)
export async function refreshBadges() {
  try {
    const { can } = usePermission()
    const nim = useAuthStore().user?.nim
    const [users, devices, leaves, unread] = await Promise.all([
      can('users') ? registrationService.getPending() : [],
      can('approval_device') ? deviceService.getAll() : [],
      can('approval_leave') ? leaveService.getRequests() : [],
      // Notifikasi belum dibaca hanya relevan untuk peserta (punya NIM)
      nim ? notificationService.getUnreadCount() : 0,
    ])
    const waiting = (list) => list.filter((r) => r.status === 'Menunggu').length
    counts.value = {
      users: users.length,
      approvalDevice: waiting(devices),
      approvalLeave: waiting(leaves),
      notifications: unread,
    }
  } catch {
    // badge hanya pelengkap, jangan sampai mengganggu menu
  }
}

export function useMenuBadges() {
  const route = useRoute()

  // Kunci = path menu di sidebar
  const byPath = computed(() => ({
    '/users': counts.value.users,
    '/approval': counts.value.approvalDevice + counts.value.approvalLeave,
    '/me/notifications': counts.value.notifications,
  }))
  const countFor = (to) => byPath.value[to] ?? 0

  onMounted(() => {
    refreshBadges()
    owners += 1
    if (!timer) timer = setInterval(refreshBadges, POLL_MS)
  })
  onBeforeUnmount(() => {
    owners -= 1
    if (owners <= 0) {
      clearInterval(timer)
      timer = null
    }
  })
  watch(() => route.fullPath, refreshBadges)

  return { countFor, counts }
}
