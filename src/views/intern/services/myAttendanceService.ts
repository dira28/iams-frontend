import { simulate } from '../../../shared/services/api'
import { toISODate, formatTime } from '../../../shared/utils/format'
import { DEFAULT_ENVIRONMENT } from '../../report/utils/report'
import { useAuthStore } from '../../auth/store/auth'

const DEMO_NIM = '220123456' // only the demo account starts with history
const MIN_INTERVAL = 5000 // minimum gap between attendance actions

const PATTERN = ['Hadir', 'Hadir', 'Terlambat', 'Hadir', 'Izin', 'Hadir', 'Hadir', 'Alpha', 'Hadir']
const ACTIVITY_SETS = [
  ['Membuat desain UI halaman login', 'Mengecek tampilan responsive di HP'],
  ['Fix bug pada menu laporan', 'Update dokumentasi project'],
  ['Meeting dengan mentor', 'Membuat komponen tabel dan filter'],
  ['Mempelajari fitur baru', 'Membuat data dummy untuk halaman rekap'],
]

// 25 working days before today, with their reports
function seed() {
  const rows = []
  const reps = []
  const d = new Date()
  let i = 0
  while (rows.length < 25) {
    d.setDate(d.getDate() - 1)
    if (d.getDay() === 0 || d.getDay() === 6) continue
    const status = PATTERN[i % PATTERN.length]
    const off = status === 'Izin' || status === 'Alpha'
    const date = toISODate(d)
    rows.push({
      id: i + 1,
      date,
      checkIn: off ? '-' : status === 'Terlambat' ? '08:20' : '07:58',
      checkOut: off ? '-' : '17:02',
      status,
    })
    if (!off) {
      const activities = ACTIVITY_SETS[i % ACTIVITY_SETS.length]
      reps.push({
        id: i + 1,
        date,
        activities,
        obstacles: '',
        solution: '',
        environment: [...DEFAULT_ENVIRONMENT],
        content: activities.join('; '),
        status: 'Disetujui',
      })
    }
    i++
  }
  return { rows, reps }
}

const stores = new Map()

function mine() {
  const nim = useAuthStore().user?.nim ?? 'guest'
  if (!stores.has(nim)) {
    const { rows, reps } = nim === DEMO_NIM ? seed() : { rows: [], reps: [] }
    stores.set(nim, { db: rows, reports: reps, lastAction: 0 })
  }
  return stores.get(nim)
}

const todayOf = (list) => list.find((r) => r.date === toISODate()) ?? null

function guardInterval(store) {
  const wait = Math.ceil((MIN_INTERVAL - (Date.now() - store.lastAction)) / 1000)
  if (wait > 0) throw new Error(`Tunggu ${wait} detik sebelum absen lagi`)
  store.lastAction = Date.now()
}

// Read-only view for the admin side: today's state of any intern
export function peekToday(nim: string) {
  const store = stores.get(nim)
  const attendance = store ? todayOf(store.db) : null
  return {
    checkIn: attendance?.checkIn ?? null,
    checkOut: attendance && attendance.checkOut !== '-' ? attendance.checkOut : null,
    hasReport: !!(store && todayOf(store.reports)),
  }
}

export const myAttendanceService = {
  getHistory: () => simulate([...mine().db]),
  getToday: () => simulate(todayOf(mine().db)),
  getReports: () => simulate([...mine().reports]),
  getTodayReport: () => simulate(todayOf(mine().reports)),

  async checkIn(evidence = null) {
    const store = mine()
    guardInterval(store)
    if (todayOf(store.db)) throw new Error('Kamu sudah absen masuk hari ini')

    const now = formatTime()
    const item = {
      id: Date.now(),
      date: toISODate(),
      checkIn: now,
      checkOut: '-',
      status: now > '08:00' ? 'Terlambat' : 'Hadir', // dummy rule: after 08:00 is late
      checkInEvidence: evidence,
    }
    store.db = [item, ...store.db]
    return simulate(item)
  },

  // payload: { activities[], obstacles, solution, environment[] }
  saveReport(payload) {
    const store = mine()
    const item = {
      id: Date.now(),
      date: toISODate(),
      ...payload,
      content: payload.activities.join('; '),
      status: 'Menunggu',
    }
    store.reports = [item, ...store.reports.filter((r) => r.date !== item.date)]
    return simulate(item)
  },

  async checkOut(evidence = null) {
    const store = mine()
    if (!todayOf(store.reports)) throw new Error('Buat laporan aktivitas dulu sebelum absen pulang')
    guardInterval(store)
    store.db = store.db.map((r) => (r.date === toISODate() ? { ...r, checkOut: formatTime(), checkOutEvidence: evidence } : r))
    return simulate(todayOf(store.db))
  },
}
