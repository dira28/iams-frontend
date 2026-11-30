import { simulate } from '../../../shared/services/api'
import { notificationService } from '../../notification/services/notificationService'
import { useAuthStore } from '../../auth/store/auth'

const STORAGE_KEY = 'iams_device_id'
const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString()
const lower = (s) => s.toLowerCase()
const currentUser = () => useAuthStore().user
const latestOf = (nim) => devices.filter((d) => d.nim === nim).sort((a, b) => b.id - a.id)[0] ?? null

let seq = 100

let devices = [
  { id: 1, name: 'Budi Santoso', nim: '220123457', device: 'Samsung Galaxy A54', os: 'Android 14', deviceId: 'A54-9F2C-71D0', requestedAt: ago(3), status: 'Menunggu', reason: '' },
  { id: 2, name: 'Andi Pratama', nim: '220123456', device: 'Oppo Reno 8', os: 'Android 13', deviceId: 'R8-44AB-90E1', requestedAt: ago(70), status: 'Disetujui', reason: '' },
  { id: 3, name: 'Citra Lestari', nim: '220123460', device: 'Xiaomi Redmi Note 12', os: 'Android 13', deviceId: 'RN12-77CD-1A3F', requestedAt: ago(52), status: 'Disetujui', reason: '' },
  { id: 4, name: 'Dewi Anggraini', nim: '220123461', device: 'iPhone 11', os: 'iOS 17', deviceId: 'IP11-0B6E-55C2', requestedAt: ago(26), status: 'Ditolak', reason: 'Device tidak sesuai dengan data pendaftaran' },
  { id: 5, name: 'Eko Prasetyo', nim: '220123470', device: 'Realme C55', os: 'Android 13', deviceId: 'C55-1D2E-88AA', requestedAt: ago(8), status: 'Menunggu', reason: '' },
]

function localDeviceId() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return saved
    const id = `DEV-${Math.random().toString(16).slice(2, 10).toUpperCase()}`
    localStorage.setItem(STORAGE_KEY, id)
    return id
  } catch {
    return 'DEV-UNKNOWN'
  }
}

function describeThisDevice() {
  const ua = navigator.userAgent
  const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Perangkat'
  const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser'
  return { device: `${browser} di ${os}`, os }
}

export const deviceService = {
  getAll: () => simulate([...devices].sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))),

  // Latest device request of the logged-in intern, or null
  getMine: () => simulate(latestOf(currentUser()?.nim)),

  request() {
    const me = currentUser()
    const current = latestOf(me.nim)
    if (current && current.status !== 'Ditolak') throw new Error('Pengajuan perangkat sudah ada')

    devices = [
      { id: ++seq, name: me.name, nim: me.nim, ...describeThisDevice(), deviceId: localDeviceId(), requestedAt: new Date().toISOString(), status: 'Menunggu', reason: '' },
      ...devices,
    ]
    return simulate(null)
  },

  setStatus(id, status, reason = '') {
    const item = devices.find((d) => d.id === id)
    devices = devices.map((d) => (d.id === id ? { ...d, status, reason } : d))
    notificationService.add({
      type: 'device',
      title: `Device ${lower(status)}`,
      message: `Pengajuan device ${item.device} atas nama ${item.name} ${lower(status)}.${reason ? ` Alasan: ${reason}` : ''}`,
    })
    return simulate(null)
  },
}
