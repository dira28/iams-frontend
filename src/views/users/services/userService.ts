import { userData } from '../../../data/userData'
import { simulate } from '../../../shared/services/api'
import { roleLabels } from '../../auth/data/roles'

let db: any[] = [...userData]
let trash: any[] = []

export const userService = {
  getAll: () => simulate(db),

  create: (payload) => {
    const item = { id: Date.now(), ...payload }
    db = [item, ...db]
    return simulate(item)
  },

  update: (id, payload) => {
    db = db.map((u) => (u.id === id ? { ...u, ...payload } : u))
    return simulate(db.find((u) => u.id === id))
  },

  // Hapus lunak: pindah ke Data Terhapus
  remove: (id) => {
    const user = db.find((u) => u.id === id)
    if (user) {
      db = db.filter((u) => u.id !== id)
      trash = [{ ...user, deletedAt: new Date().toISOString() }, ...trash]
    }
    return simulate({ id })
  },

  // ---- Data Terhapus ----
  listTrashed: () =>
    simulate(
      trash.map((u) => ({
        id: u.id,
        title: u.name,
        subtitle: `@${u.username} | ${roleLabels[u.role] ?? u.role}`,
        deletedAt: u.deletedAt,
      })),
    ),

  async restore(id) {
    const user = trash.find((u) => u.id === id)
    if (!user) throw new Error('Data tidak ditemukan di Data Terhapus')
    if (db.some((u) => u.username === user.username)) {
      throw new Error(`Username @${user.username} sudah dipakai akun aktif, jadi tidak bisa dipulihkan`)
    }
    const { deletedAt: _deletedAt, ...rest } = user
    trash = trash.filter((u) => u.id !== id)
    db = [rest, ...db]
    return simulate(null)
  },

  async purge(id) {
    trash = trash.filter((u) => u.id !== id)
    return simulate(null)
  },
}
