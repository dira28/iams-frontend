// Penyimpan data dummy bergaya tabel database: baris ERD (snake_case, id UUID).
// Saat backend siap, service tinggal mengganti pemanggilan tabel ini dengan request API.
// Hapus lunak memakai kolom deleted_at [usulan]: baris terhapus disembunyikan dari pembacaan biasa
// dan hanya muncul lewat trashed().

export const nowIso = () => new Date().toISOString()

export function uuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  // Cadangan untuk konteks tidak aman (http biasa)
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

type WithId = { id: string }
type Stored<T> = T & { deleted_at?: string | null }
type Trashed<T> = T & { deleted_at: string }

const copy = <T>(row: T): T => ({ ...row })

export function createTable<T extends WithId>(seed: T[] = []) {
  let rows: Stored<T>[] = seed.map(copy)
  const active = (): Stored<T>[] => rows.filter((r) => !r.deleted_at)

  const table = {
    // Pembacaan biasa hanya mengembalikan baris yang tidak terhapus, dalam bentuk salinan
    all: (): T[] => active().map(copy),

    find(id: string): T | null {
      const row = active().find((r) => r.id === id)
      return row ? copy(row) : null
    },

    // Termasuk baris di Data Terhapus
    findAny(id: string): Stored<T> | null {
      const row = rows.find((r) => r.id === id)
      return row ? copy(row) : null
    },

    first(fn: (row: T) => boolean): T | null {
      const row = active().find(fn)
      return row ? copy(row) : null
    },

    where: (fn: (row: T) => boolean): T[] => active().filter(fn).map(copy),

    count: (fn: (row: T) => boolean = () => true): number => active().filter(fn).length,

    insert(data: Partial<T>): T {
      const now = nowIso()
      const row = { id: uuid(), created_at: now, updated_at: now, ...data } as unknown as Stored<T>
      rows = [...rows, row]
      return copy(row)
    },

    update(id: string, patch: Partial<T>): T | null {
      let updated: Stored<T> | null = null
      rows = rows.map((r) => {
        if (r.id !== id || r.deleted_at) return r
        updated = { ...r, ...patch, updated_at: nowIso() } as Stored<T>
        return updated
      })
      return updated ? copy(updated) : null
    },

    // Hapus lunak: baris pindah ke Data Terhapus
    softDelete(id: string) {
      rows = rows.map((r) => (r.id === id && !r.deleted_at ? { ...r, deleted_at: nowIso() } : r))
    },

    restore(id: string) {
      rows = rows.map((r) => (r.id === id && r.deleted_at ? { ...r, deleted_at: null, updated_at: nowIso() } : r))
    },

    trashed(): Trashed<T>[] {
      return rows
        .filter((r) => r.deleted_at)
        .sort((a, b) => String(b.deleted_at).localeCompare(String(a.deleted_at)))
        .map(copy) as unknown as Trashed<T>[]
    },

    // Hapus permanen
    purge(id: string) {
      rows = rows.filter((r) => r.id !== id)
    },

    // Dipertahankan untuk pemanggil lama; pakai softDelete untuk data yang harus bisa dipulihkan
    remove(id: string) {
      table.purge(id)
    },
  }

  return table
}
