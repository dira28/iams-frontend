import { simulate } from '../../../shared/services/api'
import { notificationService } from '../../notification/services/notificationService'
import { useAuthStore } from '../../auth/store/auth'
import { toISODate } from '../../../shared/utils/format'
import { countLeaveDays, leaveLimitService } from './leaveLimitService'

const day = (n) => toISODate(new Date(Date.now() + n * 864e5))
const lower = (s) => s.toLowerCase()
const currentUser = () => useAuthStore().user
const newestFirst = (list) => [...list].sort((a, b) => b.startDate.localeCompare(a.startDate))

let seq = 100

let requests = [
  { id: 1, name: 'Andi Pratama', nim: '220123456', type: 'Sakit', startDate: day(-18), endDate: day(-17), note: 'Demam dan perlu istirahat.', fileName: 'surat-dokter.pdf', status: 'Disetujui', reason: '' },
  { id: 2, name: 'Andi Pratama', nim: '220123456', type: 'Keperluan Pribadi', startDate: day(-10), endDate: day(-10), note: 'Mengurus dokumen keluarga.', fileName: '', status: 'Ditolak', reason: 'Bertepatan dengan jadwal presentasi' },
  { id: 3, name: 'Andi Pratama', nim: '220123456', type: 'Izin', startDate: day(2), endDate: day(2), note: 'Menghadiri acara sekolah', fileName: '', status: 'Menunggu', reason: '' },
  { id: 4, name: 'Citra Lestari', nim: '220123460', type: 'Keperluan Pribadi', startDate: day(3), endDate: day(3), note: 'Mengurus dokumen keluarga', fileName: '', status: 'Menunggu', reason: '' },
  { id: 5, name: 'Dewi Anggraini', nim: '220123461', type: 'Sakit', startDate: day(-4), endDate: day(-3), note: 'Sakit perut', fileName: 'resep.jpg', status: 'Disetujui', reason: '' },
  { id: 6, name: 'Budi Santoso', nim: '220123457', type: 'Cuti', startDate: day(-8), endDate: day(-6), note: 'Acara keluarga di luar kota', fileName: '', status: 'Ditolak', reason: 'Masa magang belum memenuhi syarat cuti' },
]

// Jatah izin: pengajuan yang menunggu ikut dihitung, yang ditolak tidak
function quotaFor(nim) {
  const limit = leaveLimitService.limitFor(nim)
  const used = requests
    .filter((r) => r.nim === nim && r.status !== 'Ditolak' && leaveLimitService.isCounted(r.type))
    .reduce((sum, r) => sum + countLeaveDays(r.startDate, r.endDate), 0)
  return { limit, used, remaining: Math.max(0, limit - used), excludeSick: leaveLimitService.isSickExcluded() }
}

export const leaveService = {
  // Current intern's own requests
  getAll() {
    const me = currentUser()
    return simulate(newestFirst(requests.filter((r) => r.nim === me?.nim)))
  },

  getQuota: () => simulate(quotaFor(currentUser()?.nim)),

  create(data) {
    const me = currentUser()
    if (leaveLimitService.isCounted(data.type)) {
      const requested = countLeaveDays(data.startDate, data.endDate)
      const { remaining, limit } = quotaFor(me?.nim)
      if (requested > remaining) {
        throw new Error(`Pengajuan ${requested} hari kerja melebihi sisa jatah izin (${remaining} dari ${limit} hari).`)
      }
    }
    requests = [{ ...data, id: ++seq, name: me.name, nim: me.nim, status: 'Menunggu', reason: '' }, ...requests]
    return simulate(null)
  },

  // Admin side
  getRequests: () => simulate(newestFirst(requests)),

  setStatus(id, status, reason = '') {
    const item = requests.find((r) => r.id === id)
    requests = requests.map((r) => (r.id === id ? { ...r, status, reason } : r))
    notificationService.add({
      type: 'leave',
      title: `Izin ${lower(status)}`,
      message: `Pengajuan izin ${lower(item.type)} ${item.name} ${lower(status)}.${reason ? ` Alasan: ${reason}` : ''}`,
      recipients: [item.nim],
    })
    return simulate(null)
  },
}
