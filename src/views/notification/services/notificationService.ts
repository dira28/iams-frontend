import { simulate } from '../../../shared/services/api'
import { authService } from '../../auth/services/authService'
import { useAuthStore } from '../../auth/store/auth'
import type { MyNotification, NotificationInput, NotificationItem, Recipient } from '../types'

// Account typing lives in authService; only these fields are read here
type AccountLike = { nim?: string; name: string; school?: string }

const ago = (h: number) => new Date(Date.now() - h * 3600e3).toISOString()
let seq = 100

let items: NotificationItem[] = [
  { id: 1, type: 'account', title: 'Akun berhasil dibuat', message: 'Akun untuk Andi Pratama berhasil dibuat dan dihubungkan dengan data peserta.', createdAt: ago(30), recipients: null },
  { id: 2, type: 'device', title: 'Device disetujui', message: 'Pengajuan device Xiaomi Redmi Note 12 atas nama Citra Lestari disetujui.', createdAt: ago(20), recipients: null },
  { id: 3, type: 'leave', title: 'Izin disetujui', message: 'Pengajuan izin sakit Dewi Anggraini disetujui.', createdAt: ago(9), recipients: null },
  { id: 4, type: 'reminder', title: 'Pengingat laporan', message: 'Jangan lupa mengisi laporan aktivitas sebelum absen pulang.', createdAt: ago(5), recipients: null },
  { id: 5, type: 'info', title: 'Libur nasional', message: 'Hari Jumat depan kantor libur. Absensi tidak diwajibkan.', createdAt: ago(2), recipients: null },
]

// Status dibaca per peserta (NIM -> id notifikasi)
const readIds = new Map<string, Set<number>>()
const readSet = (nim: string): Set<number> => {
  let set = readIds.get(nim)
  if (!set) {
    set = new Set()
    readIds.set(nim, set)
  }
  return set
}

const currentNim = () => useAuthStore().user?.nim ?? ''
const forNim = (nim: string) => items.filter((i) => !i.recipients || i.recipients.includes(nim))
const newestFirst = <T extends NotificationItem>(list: T[]) => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

export const notificationService = {
  // Semua notifikasi, untuk halaman HR/admin
  getAll: () => simulate(newestFirst(items)),

  // Hanya yang ditujukan ke peserta yang sedang login
  getMine: () => {
    const nim = currentNim()
    const read = readSet(nim)
    const list: MyNotification[] = newestFirst(forNim(nim)).map((i) => ({ ...i, read: read.has(i.id) }))
    return simulate(list)
  },

  getUnreadCount: () => {
    const nim = currentNim()
    const read = readSet(nim)
    return simulate(forNim(nim).filter((i) => !read.has(i.id)).length)
  },

  markRead(id: number) {
    readSet(currentNim()).add(id)
    return simulate(null)
  },

  markAllRead() {
    const nim = currentNim()
    const read = readSet(nim)
    forNim(nim).forEach((i) => read.add(i.id))
    return simulate(null)
  },

  // Peserta aktif yang bisa dipilih sebagai penerima
  getRecipients: () => {
    const accounts = authService.listInterns({ status: 'Disetujui' }) as unknown as AccountLike[]
    const list: Recipient[] = accounts
      .filter((a) => a.nim)
      .map((a) => ({ nim: a.nim as string, name: a.name, school: a.school ?? '-' }))
      .sort((a, b) => a.name.localeCompare(b.name, 'id'))
    return simulate(list)
  },

  add({ type, title, message, recipients = null, link }: NotificationInput) {
    items = [{ id: ++seq, type, title, message, createdAt: new Date().toISOString(), recipients, link }, ...items]
  },
}
