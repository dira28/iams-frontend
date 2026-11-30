import { simulate } from '../../../shared/services/api'

const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString()
let seq = 100

let items = [
  { id: 1, type: 'account', title: 'Akun berhasil dibuat', message: 'Akun untuk Andi Pratama berhasil dibuat dan dihubungkan dengan data peserta.', createdAt: ago(30) },
  { id: 2, type: 'device', title: 'Device disetujui', message: 'Pengajuan device Xiaomi Redmi Note 12 atas nama Citra Lestari disetujui.', createdAt: ago(20) },
  { id: 3, type: 'leave', title: 'Izin disetujui', message: 'Pengajuan izin sakit Dewi Anggraini disetujui.', createdAt: ago(9) },
  { id: 4, type: 'reminder', title: 'Pengingat laporan', message: 'Jangan lupa mengisi laporan aktivitas sebelum absen pulang.', createdAt: ago(5) },
  { id: 5, type: 'info', title: 'Libur nasional', message: 'Hari Jumat depan kantor libur. Absensi tidak diwajibkan.', createdAt: ago(2) },
]

export const notificationService = {
  getAll: () => simulate([...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt))),
  add({ type, title, message }) {
    items = [{ id: ++seq, type, title, message, createdAt: new Date().toISOString() }, ...items]
  },
}
