import { toISODate } from './format'

const parse = (iso) => new Date(`${iso}T00:00:00`)
const label = (iso) => parse(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

export const formatRangeLabel = ({ start, end }) => (start === end ? label(start) : `${label(start)} - ${label(end)}`)

// Empty start/end means no limit
export const inRange = (iso, { start, end }) => (!start || iso >= start) && (!end || iso <= end)

export function rangePresets() {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  const daysAgo = (n) => new Date(y, m, now.getDate() - n)

  return [
    { label: 'Hari ini', start: toISODate(now), end: toISODate(now) },
    { label: '7 hari terakhir', start: toISODate(daysAgo(6)), end: toISODate(now) },
    { label: '30 hari terakhir', start: toISODate(daysAgo(29)), end: toISODate(now) },
    { label: 'Bulan ini', start: toISODate(new Date(y, m, 1)), end: toISODate(new Date(y, m + 1, 0)) },
    { label: 'Bulan lalu', start: toISODate(new Date(y, m - 1, 1)), end: toISODate(new Date(y, m, 0)) },
  ]
}
