// Konfigurasi tiap Master Data: kolom tabel dan kolom form
// slug      = bagian URL (/master-data/<slug>), harus sama dengan sub-menu di shared/config/menuData
// type      = text (default) | number | textarea | select (options = nama entitas sumber pilihan)
export const ENTITIES: Record<string, any> = {
  schools: {
    slug: 'schools',
    label: 'Sekolah',
    singular: 'sekolah',
    columns: [
      { key: 'name', label: 'Nama sekolah' },
      { key: 'address', label: 'Alamat' },
    ],
    fields: [
      { key: 'name', label: 'Nama sekolah', required: true },
      { key: 'address', label: 'Alamat', type: 'textarea' },
    ],
  },
  locations: {
    slug: 'locations',
    label: 'Lokasi',
    singular: 'lokasi',
    columns: [
      { key: 'name', label: 'Nama lokasi' },
      { key: 'latitude', label: 'Latitude' },
      { key: 'longitude', label: 'Longitude' },
      { key: 'radius', label: 'Radius absen' },
    ],
    fields: [
      { key: 'name', label: 'Nama lokasi', required: true },
      { key: 'latitude', label: 'Latitude', type: 'number', required: true, hint: 'Contoh: -7.3305' },
      { key: 'longitude', label: 'Longitude', type: 'number', required: true, hint: 'Contoh: 110.5084' },
      { key: 'radius', label: 'Radius absen (meter)', type: 'number', required: true, default: 100, min: 10 },
    ],
  },
  companies: {
    slug: 'companies',
    label: 'Perusahaan',
    singular: 'perusahaan',
    columns: [
      { key: 'code', label: 'Kode' },
      { key: 'name', label: 'Nama perusahaan' },
      { key: 'address', label: 'Alamat' },
    ],
    fields: [
      { key: 'code', label: 'Kode', required: true },
      { key: 'name', label: 'Nama perusahaan', required: true },
      { key: 'address', label: 'Alamat', type: 'textarea' },
    ],
  },
  branches: {
    slug: 'branches',
    label: 'Cabang',
    singular: 'cabang',
    columns: [
      { key: 'company', label: 'Perusahaan' },
      { key: 'code', label: 'Kode' },
      { key: 'name', label: 'Nama cabang' },
    ],
    fields: [
      { key: 'companyId', label: 'Perusahaan', type: 'select', options: 'companies', required: true },
      { key: 'code', label: 'Kode', required: true },
      { key: 'name', label: 'Nama cabang', required: true },
    ],
  },
  positions: {
    slug: 'positions',
    label: 'Posisi',
    singular: 'posisi',
    columns: [{ key: 'name', label: 'Nama posisi' }],
    fields: [{ key: 'name', label: 'Nama posisi', required: true }],
  },
  leaveTypes: {
    slug: 'leave-types',
    label: 'Tipe Izin',
    singular: 'tipe izin',
    columns: [
      { key: 'name', label: 'Nama tipe izin' },
      { key: 'description', label: 'Deskripsi' },
    ],
    fields: [
      { key: 'name', label: 'Nama tipe izin', required: true },
      { key: 'description', label: 'Deskripsi', type: 'textarea' },
    ],
  },
}

export const ENTITY_KEYS = Object.keys(ENTITIES)
export const DEFAULT_ENTITY = 'schools'

export function entityBySlug(slug: string) {
  const key = ENTITY_KEYS.find((k) => ENTITIES[k].slug === slug)
  return key ? { key, config: ENTITIES[key] } : null
}
