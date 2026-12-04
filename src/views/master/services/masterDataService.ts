import { simulate } from '../../../shared/services/api'
import { db } from '../../../shared/db'
import {
  fromBranch, fromCompany, fromLeaveType, fromLocation, fromPosition, fromSchool,
  toBranch, toCompany, toLeaveType, toLocation, toPosition, toSchool,
} from '../../../shared/adapters/master'

const companyName = (id: string) => db.companies.findAny(id)?.name ?? '-'

type EntityDef = {
  table: any
  toUi: (row: any) => any
  fromUi: (payload: any, create?: boolean) => any
  subtitle: (row: any) => string // keterangan singkat di halaman Data Terhapus
}

// Tiap entitas Master Data: tabel ERD + pengubah baris <-> bentuk halaman
const ENTITY: Record<string, EntityDef> = {
  schools: { table: db.schools, toUi: toSchool, fromUi: fromSchool, subtitle: (r) => r.address || '' },
  locations: {
    table: db.locations,
    toUi: toLocation,
    fromUi: fromLocation,
    subtitle: (r) => `${r.latitude}, ${r.longitude} | radius ${r.radius_m} m`,
  },
  companies: { table: db.companies, toUi: toCompany, fromUi: fromCompany, subtitle: (r) => `Kode ${r.code}` },
  branches: {
    table: db.branches,
    toUi: (r) => toBranch(r, companyName(r.company_id)),
    fromUi: fromBranch,
    subtitle: (r) => `${companyName(r.company_id)} | Kode ${r.code}`,
  },
  positions: { table: db.positions, toUi: toPosition, fromUi: fromPosition, subtitle: () => '' },
  leaveTypes: { table: db.leave_types, toUi: toLeaveType, fromUi: fromLeaveType, subtitle: (r) => r.description || '' },
}

// Nama (dan kode untuk perusahaan/cabang) tidak boleh kembar dengan data aktif
function assertUnique(entity: string, payload: any, ignoreId: string | null = null) {
  const rows = ENTITY[entity].table.all()
  const clash = (field: string) =>
    rows.some(
      (r: any) => r.id !== ignoreId && String(r[field] ?? '').trim().toLowerCase() === String(payload[field] ?? '').trim().toLowerCase(),
    )
  if (clash('name')) throw new Error('Nama sudah ada')
  if ((entity === 'companies' || entity === 'branches') && clash('code')) throw new Error('Kode sudah dipakai')
}

export const masterDataService = {
  // Terbaru di atas
  list: (entity: string) => {
    const { table, toUi } = ENTITY[entity]
    const rows = table.all().reverse().sort((a: any, b: any) => b.created_at.localeCompare(a.created_at))
    return simulate(rows.map(toUi))
  },

  async create(entity: string, payload: any) {
    assertUnique(entity, payload)
    ENTITY[entity].table.insert(ENTITY[entity].fromUi(payload, true))
    return simulate(null)
  },

  async update(entity: string, id: string, payload: any) {
    assertUnique(entity, payload, id)
    ENTITY[entity].table.update(id, ENTITY[entity].fromUi(payload, false))
    return simulate(null)
  },

  // Hapus lunak: pindah ke Data Terhapus
  async remove(entity: string, id: string) {
    if (entity === 'companies') {
      const used = db.branches.count((b) => b.company_id === id)
      if (used) throw new Error(`Perusahaan masih dipakai oleh ${used} cabang`)
    }
    ENTITY[entity].table.softDelete(id)
    return simulate(null)
  },

  // ---- Data Terhapus ----
  listTrashed(entity: string) {
    const { table, subtitle } = ENTITY[entity]
    return simulate(
      table.trashed().map((r: any) => ({ id: r.id, title: r.name, subtitle: subtitle(r), deletedAt: r.deleted_at })),
    )
  },

  async restore(entity: string, id: string) {
    const { table } = ENTITY[entity]
    const row = table.findAny(id)
    if (!row?.deleted_at) throw new Error('Data tidak ditemukan di Data Terhapus')

    if (entity === 'branches' && !db.companies.find(row.company_id)) {
      throw new Error(`Pulihkan perusahaan "${companyName(row.company_id)}" dulu`)
    }
    try {
      assertUnique(entity, row, id)
    } catch (e) {
      throw new Error(`${(e as Error).message} pada data aktif, jadi tidak bisa dipulihkan`)
    }
    table.restore(id)
    return simulate(null)
  },

  async purge(entity: string, id: string) {
    if (entity === 'companies' && db.branches.trashed().some((b) => b.company_id === id)) {
      throw new Error('Perusahaan masih dipakai cabang di Data Terhapus. Hapus permanen cabangnya dulu')
    }
    ENTITY[entity].table.purge(id)
    return simulate(null)
  },

  // Dipakai form lain (mis. Register) untuk daftar pilihan; hanya data aktif
  names: (entity: string): string[] => ENTITY[entity].table.all().map((r: any) => r.name),
  options: (entity: string) => ENTITY[entity].table.all().map((r: any) => ({ value: r.id, label: r.name })),
}
