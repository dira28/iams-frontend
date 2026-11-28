import { simulate } from '../../../shared/services/api'

let db = [
  { id: 1, type: 'Sakit', startDate: '2026-11-10', endDate: '2026-11-11', note: 'Demam dan perlu istirahat.', fileName: 'Surat_Dokter.pdf', status: 'Disetujui' },
  { id: 2, type: 'Keperluan Pribadi', startDate: '2026-11-18', endDate: '2026-11-18', note: 'Mengurus dokumen keluarga.', fileName: '', status: 'Ditolak' },
]

export const leaveService = {
  getAll: () => simulate(db),

  create: (payload) => {
    const item = { id: Date.now(), status: 'Menunggu', ...payload }
    db = [item, ...db]
    return simulate(item)
  },
}
