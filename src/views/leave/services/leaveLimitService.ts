import { simulate } from '../../../shared/services/api'
import { authService } from '../../auth/services/authService'

export type LeaveLimitSettings = {
  defaultDays: number
  excludeSick: boolean
  overrides: Record<string, number> // NIM -> batas khusus
}

export type LeaveQuota = {
  limit: number
  used: number
  remaining: number
  excludeSick: boolean
}

// Account typing lives in authService; only these fields are read here
type AccountLike = { nim?: string; name: string }

let settings: LeaveLimitSettings = { defaultDays: 6, excludeSick: true, overrides: {} }

const fromKey = (key: string) => new Date(`${key}T00:00:00`)

// Jumlah hari kerja (Senin-Jumat); tanggal mulai dan selesai ikut dihitung
export function countLeaveDays(start: string, end: string): number {
  if (!start || !end || end < start) return 0
  let count = 0
  for (const d = fromKey(start), last = fromKey(end); d <= last; d.setDate(d.getDate() + 1)) {
    if (d.getDay() !== 0 && d.getDay() !== 6) count += 1
  }
  return count
}

export const leaveLimitService = {
  get: () => simulate<LeaveLimitSettings>({ ...settings, overrides: { ...settings.overrides } }),

  save(next: LeaveLimitSettings) {
    settings = { defaultDays: next.defaultDays, excludeSick: next.excludeSick, overrides: { ...next.overrides } }
    return simulate(null)
  },

  getInterns: () => {
    const accounts = authService.listInterns({ status: 'Disetujui' }) as unknown as AccountLike[]
    return simulate(
      accounts
        .filter((a) => a.nim)
        .map((a) => ({ nim: a.nim as string, name: a.name }))
        .sort((a, b) => a.name.localeCompare(b.name, 'id')),
    )
  },

  // Sinkron, dipakai leaveService
  limitFor: (nim: string) => settings.overrides[nim] ?? settings.defaultDays,
  isSickExcluded: () => settings.excludeSick,
  isCounted: (type: string) => !(settings.excludeSick && type === 'Sakit'),
}
