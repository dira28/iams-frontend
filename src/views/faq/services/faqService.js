import { simulate } from '../../../shared/services/api'

let seq = 100

let items = [
  { id: 1, question: 'Bagaimana cara absen masuk?', answer: 'Buka aplikasi, pastikan kamu berada di radius kantor, lalu ketuk tombol Absen Masuk.', active: true },
  { id: 2, question: 'Kenapa tombol Absen Pulang tidak bisa dipakai?', answer: 'Laporan aktivitas harian wajib dibuat dulu sebelum absen pulang.', active: true },
  { id: 3, question: 'Bagaimana cara mengajukan izin?', answer: 'Buka menu Izin, isi jenis, tanggal, dan keterangan, lalu kirim. Tunggu persetujuan HR.', active: true },
  { id: 4, question: 'Device saya belum disetujui, apa yang harus dilakukan?', answer: 'Hubungi HR agar pengajuan device kamu segera diperiksa.', active: false },
]

export const faqService = {
  getAll: () => simulate([...items]),
  create(data) {
    items = [...items, { id: ++seq, ...data }]
    return simulate(null)
  },
  update(id, patch) {
    items = items.map((i) => (i.id === id ? { ...i, ...patch } : i))
    return simulate(null)
  },
  remove(id) {
    items = items.filter((i) => i.id !== id)
    return simulate(null)
  },
  move(id, dir) {
    const i = items.findIndex((x) => x.id === id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= items.length) return simulate(null)
    const copy = [...items]
    copy.splice(j, 0, copy.splice(i, 1)[0])
    items = copy
    return simulate(null)
  },
}
