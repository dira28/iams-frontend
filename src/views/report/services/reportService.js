import { simulate } from '../../../shared/services/api'
import { toISODate } from '../../../shared/utils/format'
import { DEFAULT_ENVIRONMENT } from '../utils/report'

const interns = [
  { name: 'Andi Pratama', nim: '220123456', position: 'Frontend Developer' },
  { name: 'Citra Lestari', nim: '220123460', position: 'UI/UX Designer' },
  { name: 'Dewi Anggraini', nim: '220123461', position: 'Backend Developer' },
]

const sets = [
  ['Membuat desain UI halaman login', 'Mengecek tampilan responsive di HP'],
  ['Fix bug pada menu laporan', 'Update dokumentasi project'],
  ['Meeting dengan mentor', 'Membuat komponen tabel dan filter'],
  ['Mempelajari fitur baru', 'Membuat data dummy untuk halaman rekap'],
]

function seed() {
  const rows = []
  const d = new Date()
  let id = 1
  let days = 0
  while (days < 10) {
    if (d.getDay() !== 0 && d.getDay() !== 6) {
      interns.forEach((u, i) => {
        const activities = sets[(days + i) % sets.length]
        const hasObstacle = i === 1 && days % 3 === 0
        rows.push({
          id: id++,
          date: toISODate(d),
          internName: u.name,
          internNim: u.nim,
          position: u.position,
          activities,
          obstacles: hasObstacle ? 'Koneksi internet kantor sempat tidak stabil' : '',
          solution: hasObstacle ? 'Memakai hotspot sementara' : '',
          environment: [...DEFAULT_ENVIRONMENT],
          content: activities.join('; '),
          status: days < 2 ? 'Menunggu' : days === 5 && i === 2 ? 'Ditolak' : 'Disetujui',
        })
      })
      days++
    }
    d.setDate(d.getDate() - 1)
  }
  return rows
}

let reports = seed()

export const reportService = {
  getAll: () => simulate([...reports]),
  setStatus(id, status) {
    reports = reports.map((r) => (r.id === id ? { ...r, status } : r))
    return simulate(null)
  },
}
