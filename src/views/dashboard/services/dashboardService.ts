import { simulate } from '../../../shared/services/api'
import type { AttendanceRecord, AttendanceStatus, DashboardSummary } from '../types'

export const STATUS_COLOR: Record<AttendanceStatus, string> = {
  Hadir: '#10b981',
  Terlambat: '#f59e0b',
  Izin: '#0ea5e9',
  Alpha: '#f43f5e',
}
const STATUSES: AttendanceStatus[] = ['Hadir', 'Terlambat', 'Izin', 'Alpha']

/* ------------------------------------------------------------------ */
/* ADAPTER: replace the two loaders below with your real data source.  */
/* Everything under them only needs AttendanceRecord[].                */
/* ------------------------------------------------------------------ */

const DUMMY_NAMES = ['Andi Pratama', 'Siti Rahma', 'Budi Santoso', 'Dewi Lestari', 'Rizky Maulana', 'Putri Ayu', 'Fajar Nugroho']
const pad = (n: number) => String(n).padStart(2, '0')

function dummyRecords(): AttendanceRecord[] {
  const records: AttendanceRecord[] = []
  const day = new Date()
  let made = 0
  while (made < 8) {
    if (day.getDay() !== 0 && day.getDay() !== 6) {
      const date = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`
      DUMMY_NAMES.forEach((name, i) => {
        const r = (i * 7 + made * 13 + 3) % 12
        const status: AttendanceStatus = r < 7 ? 'Hadir' : r < 10 ? 'Terlambat' : r < 11 ? 'Izin' : 'Alpha'
        const minutes = status === 'Hadir' ? 465 + ((i * 5 + made * 3) % 15) : 485 + ((i * 7 + made * 5) % 40)
        const checkIn = status === 'Izin' || status === 'Alpha' ? null : `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
        records.push({ name, date, checkIn, status })
      })
      made += 1
    }
    day.setDate(day.getDate() - 1)
  }
  return records
}

export const loadRecords = () => simulate(dummyRecords())
export const loadPending = () => simulate({ approvals: 3, users: 1 })

/* ------------------------------------------------------------------ */

const weekday = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'short' })

export function summarize(records: AttendanceRecord[], pending: DashboardSummary['pending']): DashboardSummary {
  const dates = [...new Set(records.map((r) => r.date))].sort()
  const days = dates.slice(-7)
  const refDate = days[days.length - 1] ?? ''
  const prevDate = days[days.length - 2]

  const byDay = (d?: string) => records.filter((r) => r.date === d)
  const count = (d: string | undefined, s: AttendanceStatus) => byDay(d).filter((r) => r.status === s).length
  const spark = (s: AttendanceStatus) => days.map((d) => count(d, s))
  const delta = (s: AttendanceStatus) => (prevDate ? count(refDate, s) - count(prevDate, s) : null)

  const todayTotal = byDay(refDate).length
  const present = count(refDate, 'Hadir') + count(refDate, 'Terlambat')

  const lateByName = new Map<string, number>()
  records
    .filter((r) => days.includes(r.date) && r.status === 'Terlambat')
    .forEach((r) => lateByName.set(r.name, (lateByName.get(r.name) ?? 0) + 1))

  return {
    refDate,
    rate: todayTotal ? Math.round((present / todayTotal) * 100) : 0,
    kpis: [
      { key: 'total', title: 'Total peserta', value: new Set(records.map((r) => r.name)).size, delta: null, spark: days.map((d) => byDay(d).length) },
      { key: 'hadir', title: 'Hadir', value: count(refDate, 'Hadir'), delta: delta('Hadir'), spark: spark('Hadir') },
      { key: 'terlambat', title: 'Terlambat', value: count(refDate, 'Terlambat'), delta: delta('Terlambat'), spark: spark('Terlambat') },
      { key: 'izin', title: 'Izin', value: count(refDate, 'Izin'), delta: delta('Izin'), spark: spark('Izin') },
    ],
    trend: {
      labels: days.map(weekday),
      series: STATUSES.map((s) => ({ key: s, label: s, color: STATUS_COLOR[s], values: spark(s) })),
    },
    today: STATUSES.map((s) => ({ label: s, value: count(refDate, s), color: STATUS_COLOR[s] })),
    todayTotal,
    recent: [...records]
      .sort((a, b) => b.date.localeCompare(a.date) || (b.checkIn ?? '').localeCompare(a.checkIn ?? ''))
      .slice(0, 6),
    topLate: [...lateByName.entries()]
      .map(([name, c]) => ({ name, count: c }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    pending,
  }
}

export const dashboardService = {
  async getSummary(): Promise<DashboardSummary> {
    const [records, pending] = await Promise.all([loadRecords(), loadPending()])
    return summarize(records, pending)
  },
}
