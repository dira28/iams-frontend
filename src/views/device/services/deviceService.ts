import { simulate } from '../../../shared/services/api'
import { notificationService } from '../../notification/services/notificationService'
import { useAuthStore } from '../../auth/store/auth'

const STORAGE_KEY = 'iams_device_id'
const LIMIT_KEY = 'iams_max_devices'
export const DEVICE_LIMIT = { min: 1, max: 10, default: 3 } // batas perangkat per peserta
const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString()
const lower = (s) => s.toLowerCase()
const currentUser = () => useAuthStore().user

function readMax() {
  try {
    const n = Number(localStorage.getItem(LIMIT_KEY))
    return Number.isInteger(n) && n >= DEVICE_LIMIT.min && n <= DEVICE_LIMIT.max ? n : DEVICE_LIMIT.default
  } catch {
    return DEVICE_LIMIT.default
  }
}

let maxDevices = readMax()
let seq = 100

// source: 'registration' = perangkat yang dipakai saat daftar (disetujui bersama akun di menu Kelola User)
//         'additional'   = pengajuan perangkat tambahan (disetujui di menu Approval); kosong dianggap additional
let devices = [
  { id: 1, name: 'Budi Santoso', nim: '220123457', device: 'Samsung Galaxy A54', os: 'Android 14', deviceId: 'A54-9F2C-71D0', requestedAt: ago(3), status: 'Menunggu', reason: '', source: 'registration' },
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

const byNewest = (a, b) => b.id - a.id
const mine = (nim) => devices.filter((d) => d.nim === nim)
// Pengajuan terbaru untuk perangkat yang sedang dipakai (cocok lewat ID perangkat)
const forThisDevice = (nim) => mine(nim).filter((d) => d.deviceId === localDeviceId()).sort(byNewest)[0] ?? null

export const deviceService = {
  // Batas perangkat per peserta (default 3, bisa diubah admin)
  getMaxDevices: () => maxDevices,

  setMaxDevices(n) {
    const value = Math.round(Number(n))
    if (!Number.isFinite(value) || value < DEVICE_LIMIT.min || value > DEVICE_LIMIT.max) {
      throw new Error(`Batas harus antara ${DEVICE_LIMIT.min} dan ${DEVICE_LIMIT.max}`)
    }
    maxDevices = value
    try {
      localStorage.setItem(LIMIT_KEY, String(value))
    } catch {}
    return simulate(null)
  },

  // ID perangkat yang sedang dipakai
  currentDeviceId: () => localDeviceId(),

  // Hanya pengajuan perangkat tambahan; perangkat dari pendaftaran ditangani di Kelola User
  getAll: () =>
    simulate(devices.filter((d) => d.source !== 'registration').sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))),

  // Semua perangkat milik satu peserta (dipakai kartu Pendaftaran Baru)
  getByNim: (nim) => simulate(mine(nim).sort(byNewest)),

  // Perangkat milik peserta yang sedang login
  getMyDevices: () => simulate(mine(currentUser()?.nim).sort(byNewest)),

  // Pengajuan untuk perangkat yang sedang dipakai, atau null kalau belum pernah diajukan
  getMine: () => simulate(forThisDevice(currentUser()?.nim)),

  describeThis: () => describeThisDevice(),

  // Dipanggil saat daftar: perangkat ini ikut diajukan, disetujui bersama akunnya
  addRegistration({ name, nim }) {
    devices = [
      { id: ++seq, name, nim, ...describeThisDevice(), deviceId: localDeviceId(), requestedAt: new Date().toISOString(), status: 'Menunggu', reason: '', source: 'registration' },
      ...devices,
    ]
  },

  // Dipanggil saat HR menyetujui/menolak pendaftaran
  setStatusByNim(nim, status, reason = '') {
    devices = devices.map((d) =>
      d.nim === nim && d.source === 'registration' && d.status === 'Menunggu' ? { ...d, status, reason } : d,
    )
  },

  // Pengajuan perangkat tambahan oleh peserta
  request() {
    const me = currentUser()
    const current = forThisDevice(me.nim)
    if (current && current.status !== 'Ditolak') throw new Error('Pengajuan untuk perangkat ini sudah ada')

    const active = mine(me.nim).filter((d) => d.status !== 'Ditolak').length
    if (active >= maxDevices) {
      throw new Error(`Batas ${maxDevices} perangkat tercapai. Hubungi HR untuk menambah batas atau mengganti perangkat.`)
    }

    devices = [
      { id: ++seq, name: me.name, nim: me.nim, ...describeThisDevice(), deviceId: localDeviceId(), requestedAt: new Date().toISOString(), status: 'Menunggu', reason: '', source: 'additional' },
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
