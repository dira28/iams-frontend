import { simulate } from '../../../shared/services/api'
import { notificationService } from '../../notification/services/notificationService'
import { toISODate } from '../../../shared/utils/format'

const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString()
const day = (n) => toISODate(new Date(Date.now() + n * 864e5))
const lower = (s) => s.toLowerCase()

let devices = [
  { id: 1, name: 'Budi Santoso', nim: '220123457', device: 'Samsung Galaxy A54', os: 'Android 14', deviceId: 'A54-9F2C-71D0', requestedAt: ago(3), status: 'Menunggu', reason: '' },
  { id: 2, name: 'Andi Pratama', nim: '220123456', device: 'Oppo Reno 8', os: 'Android 13', deviceId: 'R8-44AB-90E1', requestedAt: ago(26), status: 'Menunggu', reason: '' },
  { id: 3, name: 'Citra Lestari', nim: '220123460', device: 'Xiaomi Redmi Note 12', os: 'Android 13', deviceId: 'RN12-77CD-1A3F', requestedAt: ago(52), status: 'Disetujui', reason: '' },
  { id: 4, name: 'Dewi Anggraini', nim: '220123461', device: 'iPhone 11', os: 'iOS 17', deviceId: 'IP11-0B6E-55C2', requestedAt: ago(70), status: 'Ditolak', reason: 'Device tidak sesuai dengan data pendaftaran' },
]

let leaves = [
  { id: 1, name: 'Andi Pratama', nim: '220123456', type: 'Sakit', startDate: day(0), endDate: day(1), note: 'Demam dan dianjurkan dokter untuk istirahat', fileName: 'surat-dokter.pdf', status: 'Menunggu', reason: '' },
  { id: 2, name: 'Citra Lestari', nim: '220123460', type: 'Keperluan Pribadi', startDate: day(3), endDate: day(3), note: 'Mengurus dokumen keluarga', fileName: '', status: 'Menunggu', reason: '' },
  { id: 3, name: 'Dewi Anggraini', nim: '220123461', type: 'Sakit', startDate: day(-4), endDate: day(-3), note: 'Sakit perut', fileName: 'resep.jpg', status: 'Disetujui', reason: '' },
  { id: 4, name: 'Budi Santoso', nim: '220123457', type: 'Cuti', startDate: day(-8), endDate: day(-6), note: 'Acara keluarga di luar kota', fileName: '', status: 'Ditolak', reason: 'Masa magang belum memenuhi syarat cuti' },
]

const withReason = (reason) => (reason ? ` Alasan: ${reason}` : '')

export const approvalService = {
  getDevices: () => simulate([...devices]),
  getLeaves: () => simulate([...leaves]),

  async setDeviceStatus(id, status, reason = '') {
    const item = devices.find((d) => d.id === id)
    devices = devices.map((d) => (d.id === id ? { ...d, status, reason } : d))
    notificationService.add({
      type: 'device',
      title: `Device ${lower(status)}`,
      message: `Pengajuan device ${item.device} atas nama ${item.name} ${lower(status)}.${withReason(reason)}`,
    })
    return simulate(null)
  },

  async setLeaveStatus(id, status, reason = '') {
    const item = leaves.find((l) => l.id === id)
    leaves = leaves.map((l) => (l.id === id ? { ...l, status, reason } : l))
    notificationService.add({
      type: 'leave',
      title: `Izin ${lower(status)}`,
      message: `Pengajuan izin ${lower(item.type)} ${item.name} ${lower(status)}.${withReason(reason)}`,
    })
    return simulate(null)
  },
}
