import { simulate } from '../../../shared/services/api'
import { db } from '../../../shared/db'
import { fromFaq, fromFaqPatch, toFaq } from '../../../shared/adapters/master'

const sorted = () => db.faqs.all().sort((a, b) => a.sort_order - b.sort_order)
const nextOrder = () => Math.max(0, ...db.faqs.all().map((f) => f.sort_order)) + 1

export const faqService = {
  getAll: () => simulate(sorted().map(toFaq)),

  create(data: any) {
    db.faqs.insert({ ...fromFaq(data), url: null, photo: null, sort_order: nextOrder() })
    return simulate(null)
  },

  update(id: string, patch: any) {
    db.faqs.update(id, fromFaqPatch(patch))
    return simulate(null)
  },

  // Hapus lunak: pindah ke Data Terhapus
  remove(id: string) {
    db.faqs.softDelete(id)
    return simulate(null)
  },

  // Menukar urutan tampil dengan baris di atas (dir = -1) atau di bawah (dir = 1)
  move(id: string, dir: number) {
    const list = sorted()
    const i = list.findIndex((f) => f.id === id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= list.length) return simulate(null)
    db.faqs.update(list[i].id, { sort_order: list[j].sort_order })
    db.faqs.update(list[j].id, { sort_order: list[i].sort_order })
    return simulate(null)
  },

  // ---- Data Terhapus ----
  listTrashed: () =>
    simulate(db.faqs.trashed().map((f) => ({ id: f.id, title: f.title, subtitle: f.description, deletedAt: f.deleted_at }))),

  // FAQ yang dipulihkan tampil di urutan paling akhir
  async restore(id: string) {
    const row = db.faqs.findAny(id)
    if (!row?.deleted_at) throw new Error('Data tidak ditemukan di Data Terhapus')
    db.faqs.restore(id)
    db.faqs.update(id, { sort_order: nextOrder() })
    return simulate(null)
  },

  async purge(id: string) {
    db.faqs.purge(id)
    return simulate(null)
  },
}
