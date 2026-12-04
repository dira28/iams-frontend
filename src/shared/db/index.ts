import { createTable, nowIso, uuid } from './core'
import type { BranchRow, CompanyRow, FaqRow, LeaveTypeRow, LocationRow, PositionRow, SchoolRow } from '../types/db'

const stamp = () => ({ created_at: nowIso(), updated_at: nowIso() })

// ---------- Data awal (dummy) ----------
const schools: SchoolRow[] = [
  'SMK Wikrama 1',
  'SMK Negeri 1 Salatiga',
  'Universitas Diponegoro',
  'Universitas Negeri Semarang',
].map((name) => ({ id: uuid(), name, address: '', ...stamp() }))

const locations: LocationRow[] = [
  { id: uuid(), name: 'Kantor Pusat', latitude: -7.3305, longitude: 110.5084, radius_m: 100, ...stamp() },
  { id: uuid(), name: 'Kantor Cabang', latitude: -6.9932, longitude: 110.4203, radius_m: 100, ...stamp() },
]

const positions: PositionRow[] = [
  'Frontend Developer',
  'Backend Developer',
  'Fullstack Developer',
  'UI/UX Designer',
  'Quality Assurance',
  'Data Analyst',
  'Divisi IT',
].map((name) => ({ id: uuid(), name, ...stamp() }))

const companies: CompanyRow[] = [
  {
    id: uuid(),
    asis_company_id: 'ASIS-001',
    code: 'APG',
    name: 'PT Amazink People Group',
    address: '',
    last_synced_at: null,
    last_updated_by: null,
    ...stamp(),
  },
]

const branches: BranchRow[] = [
  { name: 'Salatiga', code: 'SLT' },
  { name: 'Semarang', code: 'SMG' },
  { name: 'Yogyakarta', code: 'YGY' },
].map((b, i) => ({
  id: uuid(),
  asis_branch_id: `ASIS-B${i + 1}`,
  company_id: companies[0].id,
  code: b.code,
  name: b.name,
  address: '',
  last_synced_at: null,
  last_updated_by: null,
  ...stamp(),
}))

const leaveTypes: LeaveTypeRow[] = ['Sakit', 'Izin', 'Cuti', 'Keperluan Pribadi', 'Lainnya'].map((name) => ({
  id: uuid(),
  name,
  description: '',
  is_counted: true,
  ...stamp(),
}))

const faqs: FaqRow[] = [
  { title: 'Bagaimana cara absen masuk?', description: 'Buka aplikasi, pastikan kamu berada di radius kantor, lalu ketuk tombol Absen Masuk.', is_active: true },
  { title: 'Kenapa tombol Absen Pulang tidak bisa dipakai?', description: 'Laporan aktivitas harian wajib dibuat dulu sebelum absen pulang.', is_active: true },
  { title: 'Bagaimana cara mengajukan izin?', description: 'Buka menu Izin, isi jenis, tanggal, dan keterangan, lalu kirim. Tunggu persetujuan HR.', is_active: true },
  { title: 'Device saya belum disetujui, apa yang harus dilakukan?', description: 'Hubungi HR agar pengajuan device kamu segera diperiksa.', is_active: false },
].map((f, i) => ({ id: uuid(), ...f, url: null, photo: null, sort_order: i + 1, ...stamp() }))

// ---------- Tabel ----------
export const db = {
  schools: createTable<SchoolRow>(schools),
  locations: createTable<LocationRow>(locations),
  positions: createTable<PositionRow>(positions),
  companies: createTable<CompanyRow>(companies),
  branches: createTable<BranchRow>(branches),
  leave_types: createTable<LeaveTypeRow>(leaveTypes),
  faqs: createTable<FaqRow>(faqs),
}

// Mode development: intip isi tabel dari konsol, mis. __db.schools.all()
if (import.meta.env.DEV) (window as any).__db = db
