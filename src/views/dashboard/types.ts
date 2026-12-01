export type AttendanceStatus = 'Hadir' | 'Terlambat' | 'Izin' | 'Alpha'

export type AttendanceRecord = {
  name: string
  date: string // YYYY-MM-DD
  checkIn: string | null // HH:mm
  status: AttendanceStatus
}

export type Kpi = {
  key: 'total' | 'hadir' | 'terlambat' | 'izin'
  title: string
  value: number
  delta: number | null
  spark: number[]
}

export type DashboardSummary = {
  refDate: string
  rate: number
  kpis: Kpi[]
  trend: {
    labels: string[]
    series: { key: string; label: string; color: string; values: number[] }[]
  }
  today: { label: string; value: number; color: string }[]
  todayTotal: number
  recent: AttendanceRecord[]
  topLate: { name: string; count: number }[]
  pending: { approvals: number; users: number }
}
