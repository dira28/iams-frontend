import { simulate } from '../../../shared/services/api'
import { formatPeriod, resolvePeriod, toKey } from '../../certificate/utils/period'
import type { InternPeriod } from '../../certificate/utils/period'

export type Extension = {
  nim: string
  previousEnd: string // 'YYYY-MM-DD'
  newEnd: string
  reason: string
  by: string
  at: string
}

let extensions: Extension[] = []

const parseKey = (key: string): Date => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const ofIntern = (nim?: string) =>
  extensions.filter((e) => e.nim === nim).sort((a, b) => b.at.localeCompare(a.at))

// Periode magang yang berlaku, sudah memperhitungkan perpanjangan terakhir
export function effectivePeriodOf(user: any): InternPeriod | null {
  const base = resolvePeriod(user ?? {})
  if (!base) return null
  const last = ofIntern(user?.nim)[0]
  return last ? { start: base.start, end: parseKey(last.newEnd) } : base
}

// Teks periode untuk tampilan; memakai teks asli kalau tanggalnya tidak terbaca
export function periodTextFor(user: any): string {
  const period = effectivePeriodOf(user)
  return period ? formatPeriod(period) : (user?.period ?? '')
}

export const contractService = {
  getExtensions: (nim: string) => simulate(ofIntern(nim)),

  async extend(input: { nim: string; previousEnd: Date; newEnd: string; reason: string; by: string }) {
    if (!input.reason.trim()) throw new Error('Alasan perpanjangan wajib diisi')
    if (input.newEnd <= toKey(input.previousEnd)) throw new Error('Tanggal baru harus setelah tanggal selesai saat ini')

    extensions = [
      {
        nim: input.nim,
        previousEnd: toKey(input.previousEnd),
        newEnd: input.newEnd,
        reason: input.reason.trim(),
        by: input.by,
        at: new Date().toISOString(),
      },
      ...extensions,
    ]
    return simulate(null)
  },
}
