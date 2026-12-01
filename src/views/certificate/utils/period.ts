export type InternPeriod = { start: Date; end: Date }
export type PeriodSource = { startDate?: string; endDate?: string; period?: string }

const MONTHS = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember']
const MONTH_RX = new RegExp(`(?:(\\d{1,2})\\s+)?(${MONTHS.join('|')})\\s+(\\d{4})`, 'gi')
const NUMERIC_RX = /\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{4}/g

const lastDay = (y: number, m: number) => new Date(y, m + 1, 0).getDate()

function parseDate(raw?: string): Date | null {
  if (!raw) return null
  let m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (m) return new Date(+m[1], +m[2] - 1, +m[3])
  m = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/)
  if (m) return new Date(+m[3], +m[2] - 1, +m[1])
  return null
}

// Adjust this one function if the intern data uses another period format
export function resolvePeriod(src: PeriodSource): InternPeriod | null {
  const start = parseDate(src.startDate)
  const end = parseDate(src.endDate)
  if (start && end) return { start, end }

  const text = src.period ?? ''
  const numeric = [...text.matchAll(NUMERIC_RX)].map((m) => parseDate(m[0]))
  if (numeric.length >= 2 && numeric[0] && numeric[1]) return { start: numeric[0], end: numeric[1] }

  const named = [...text.matchAll(MONTH_RX)]
  if (named.length >= 2) {
    const [a, b] = named
    const am = MONTHS.indexOf(a[2].toLowerCase())
    const bm = MONTHS.indexOf(b[2].toLowerCase())
    return {
      start: new Date(+a[3], am, a[1] ? +a[1] : 1),
      end: new Date(+b[3], bm, b[1] ? +b[1] : lastDay(+b[3], bm)),
    }
  }
  return null
}

export const toKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const isFinished = (p: InternPeriod, now = new Date()): boolean => {
  const endOfDay = new Date(p.end.getFullYear(), p.end.getMonth(), p.end.getDate(), 23, 59, 59)
  return now > endOfDay
}

const monthLabel = (d: Date): string => d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

export const formatPeriod = (p: InternPeriod): string => `${monthLabel(p.start)} s.d ${monthLabel(p.end)}`

export const formatIssued = (iso: string): string =>
  new Date(iso.length === 10 ? `${iso}T00:00:00` : iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
