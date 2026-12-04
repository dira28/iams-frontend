import { attendanceData } from '../../../data/attendanceData'
import { simulate } from '../../../shared/services/api'

let db = [...attendanceData]

export const attendanceService = {
  getAll: () => simulate(db),

  create: (payload) => {
    const item = { id: Date.now(), ...payload }
    db = [item, ...db]
    return simulate(item)
  },

  // editor = nama yang mengubah; payload.editNote = alasan. Keduanya jadi catatan perubahan.
  update: (id, payload, editor = '-') => {
    const edit = { editedBy: editor, editedAt: new Date().toISOString() }
    db = db.map((item) => (item.id === id ? { ...item, ...payload, ...edit } : item))
    return simulate(db.find((item) => item.id === id))
  },

  remove: (id) => {
    db = db.filter((item) => item.id !== id)
    return simulate({ id })
  },
}
