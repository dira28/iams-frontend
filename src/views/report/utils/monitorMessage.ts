import type { TodayRow } from '../types'

export type MonitorKind = 'in' | 'out' | 'report'
export type MonitorLists = Record<MonitorKind, TodayRow[]>

export const MONITOR_KINDS: MonitorKind[] = ['in', 'out', 'report']

const ATTENDANCE: Array<[MonitorKind, string]> = [
  ['in', 'HADIR'],
  ['out', 'PULANG'],
]

const dateOf = (now: Date): string =>
  now.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })

const bullet = (r: TodayRow): string =>
  `- ${r.name}${r.school ? ` (${r.school})` : ''}${r.onLeave ? ' [Izin]' : ''}`

// WhatsApp message, one block for attendance and one for activity reports
export function buildMonitorMessage(
  lists: MonitorLists,
  now: Date = new Date(),
  kinds: MonitorKind[] = MONITOR_KINDS,
): string {
  const date = dateOf(now)
  const blocks: string[] = []

  const attendance = ATTENDANCE.filter(([kind]) => kinds.includes(kind) && lists[kind].length).map(([kind, title]) =>
    [`${title} :`, ...lists[kind].map(bullet)].join('\n'),
  )
  if (attendance.length) {
    blocks.push([`Magang Tidak Presensi Kehadiran/Kepulangan [ *${date}* ]`, '', attendance.join('\n\n')].join('\n'))
  }

  if (kinds.includes('report') && lists.report.length) {
    blocks.push([`Siswa Magang Tidak Report Kegiatan [ *${date}* ] :`, ...lists.report.map(bullet)].join('\n'))
  }

  return blocks.length ? blocks.join('\n\n') : 'Semua peserta sudah lengkap.'
}
