import { formatDateLong } from '../../../shared/utils/format'

export const DEFAULT_ENVIRONMENT = [
  'Membersihkan meja kerja',
  'Merapikan meja tempat kerja',
  'Membuang sampah pada tempatnya',
]

export const toLines = (t) =>
  String(t ?? '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)

const dash = (arr) => (arr.length ? arr.map((l) => `- ${l}`) : ['-'])

// Teks laporan siap kirim (format WhatsApp)
export function buildReportText(report, user) {
  const sep = '------------------------'
  const activities = report.activities?.length ? report.activities : toLines(report.content)
  return [
    `*Report ${formatDateLong(report.date)}*`,
    sep,
    `Nama : ${user?.name ?? '-'}`,
    '',
    `Posisi : ${user?.position ?? '-'}`,
    sep,
    'A. HASIL KEGIATAN',
    ...activities.map((a) => `* ${a}`),
    '',
    'B. KENDALA',
    ...dash(toLines(report.obstacles)),
    '',
    'C. SOLUSI',
    ...dash(toLines(report.solution)),
    '',
    'D. KEPEDULIAN LINGKUNGAN',
    ...dash(report.environment ?? []),
  ].join('\n')
}
