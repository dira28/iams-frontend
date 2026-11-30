import { exportToExcel } from '../../../shared/utils/exportExcel'
import { formatDateLong, toISODate } from '../../../shared/utils/format'

const STATUS_STYLE = {
  Disetujui: { color: '047857', fill: 'D1FAE5', bold: true },
  Menunggu: { color: 'B45309', fill: 'FEF3C7', bold: true },
  Ditolak: { color: 'BE123C', fill: 'FFE4E6', bold: true },
}

const bullets = (list) => (list?.length ? list.map((l) => `• ${l}`).join('\n') : '-')

const columns = [
  { header: 'No', width: 6, align: 'center', value: (_, i) => i + 1 },
  { header: 'Tanggal', width: 20, align: 'center', value: (r) => formatDateLong(r.date) },
  { header: 'Nama', width: 24, value: (r) => r.internName },
  { header: 'NIM', width: 14, align: 'center', value: (r) => r.internNim },
  { header: 'Posisi', width: 22, value: (r) => r.position },
  { header: 'Hasil Kegiatan', width: 46, value: (r) => bullets(r.activities) },
  { header: 'Kendala', width: 30, value: (r) => r.obstacles || '-' },
  { header: 'Solusi', width: 30, value: (r) => r.solution || '-' },
  { header: 'Kepedulian Lingkungan', width: 38, value: (r) => bullets(r.environment) },
  { header: 'Status', width: 14, align: 'center', value: (r) => r.status, style: (v) => STATUS_STYLE[v] },
]

const monthLabel = (m) =>
  new Date(`${m}-01T00:00:00`).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

function describeFilters({ search, month, status }: { search?: string; month?: string; status?: string } = {}) {
  const active = [search && `Peserta: ${search}`, month && `Bulan: ${monthLabel(month)}`, status && `Status: ${status}`]
  return active.filter(Boolean).join('  |  ') || 'Semua data'
}

export function exportReports(rows, filters) {
  const count = (s) => rows.filter((r) => r.status === s).length
  const now = new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })

  return exportToExcel({
    filename: `report-magang-${toISODate()}`,
    sheetName: 'Report',
    title: 'Laporan Aktivitas Peserta Magang',
    subtitle: [
      `Diekspor: ${now}`,
      `Filter: ${describeFilters(filters)}`,
      `Total ${rows.length} laporan  |  Disetujui ${count('Disetujui')}  |  Menunggu ${count('Menunggu')}  |  Ditolak ${count('Ditolak')}`,
    ],
    columns,
    rows,
  })
}
