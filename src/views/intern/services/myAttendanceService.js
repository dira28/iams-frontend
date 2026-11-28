import { simulate } from '../../../shared/services/api'
import { toISODate, formatTime } from '../../../shared/utils/format'
import { DEFAULT_ENVIRONMENT } from '../../report/utils/report'

const pattern = ['Hadir', 'Hadir', 'Terlambat', 'Hadir', 'Izin', 'Hadir', 'Hadir', 'Alpha', 'Hadir']
const activitySets = [
  ['Membuat desain UI halaman login', 'Mengecek tampilan responsive di HP'],
  ['Fix bug pada menu laporan', 'Update dokumentasi project'],
  ['Meeting dengan mentor', 'Membuat komponen tabel dan filter'],
  ['Mempelajari fitur baru', 'Membuat data dummy untuk halaman rekap'],
]

// Riwayat dummy: 25 hari kerja sebelum hari ini (beserta laporannya)
function seed() {
  const rows = []
  const reps = []
  const d = new Date()
  let i = 0
  while (rows.length < 25) {
    d.setDate(d.getDate() - 1)
    if (d.getDay() === 0 || d.getDay() === 6) continue
    const status = pattern[i % pattern.length]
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
      const activities = activitySets[i % activitySets.length]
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

const seeded = seed()
let db = seeded.rows
let reports = seeded.reps

const todayRow = () => db.find((r) => r.date === toISODate()) ?? null
const todayReport = () => reports.find((r) => r.date === toISODate()) ?? null

// Jeda minimal antar aksi absen (anti klik ganda)
const MIN_INTERVAL = 5000
let lastAction = 0
function guardInterval() {
  const wait = Math.ceil((MIN_INTERVAL - (Date.now() - lastAction)) / 1000)
  if (wait > 0) throw new Error(`Tunggu ${wait} detik sebelum absen lagi`)
  lastAction = Date.now()
}

export const myAttendanceService = {
  getHistory: () => simulate(db),
  getToday: () => simulate(todayRow()),
  getReports: () => simulate(reports),
  getTodayReport: () => simulate(todayReport()),

  async checkIn() {
    guardInterval()
    if (todayRow()) throw new Error('Kamu sudah absen masuk hari ini')
    const now = formatTime()
    const item = {
      id: Date.now(),
      date: toISODate(),
      checkIn: now,
      checkOut: '-',
      status: now > '08:00' ? 'Terlambat' : 'Hadir', // aturan dummy: lewat 08:00 = terlambat
    }
    db = [item, ...db]
    return simulate(item)
  },

  // payload: { activities[], obstacles, solution, environment[] }
  saveReport: (payload) => {
    const item = {
      id: Date.now(),
      date: toISODate(),
      ...payload,
      content: payload.activities.join('; '),
      status: 'Menunggu',
    }
    reports = [item, ...reports.filter((r) => r.date !== item.date)]
    return simulate(item)
  },

  async checkOut() {
    // Aturan dari desain: laporan aktivitas wajib dibuat sebelum absen pulang
    if (!todayReport()) throw new Error('Buat laporan aktivitas dulu sebelum absen pulang')
    guardInterval()
    db = db.map((r) => (r.date === toISODate() ? { ...r, checkOut: formatTime() } : r))
    return simulate(todayRow())
  },
}
