// Pengubah baris ERD <-> bentuk yang dipakai halaman Master Data dan FAQ
import type { BranchRow, CompanyRow, FaqRow, LeaveTypeRow, LocationRow, PositionRow, SchoolRow } from '../types/db'

const text = (v: unknown) => String(v ?? '').trim()

// ---- Sekolah ----
export const toSchool = (r: SchoolRow) => ({ id: r.id, name: r.name, address: r.address })
export const fromSchool = (p: any) => ({ name: text(p.name), address: text(p.address) })

// ---- Lokasi ----
export const toLocation = (r: LocationRow) => ({
  id: r.id,
  name: r.name,
  latitude: r.latitude,
  longitude: r.longitude,
  radius: r.radius_m,
})
export const fromLocation = (p: any) => ({
  name: text(p.name),
  latitude: Number(p.latitude),
  longitude: Number(p.longitude),
  radius_m: Number(p.radius),
})

// ---- Perusahaan ----
export const toCompany = (r: CompanyRow) => ({ id: r.id, code: r.code, name: r.name, address: r.address })
// Kolom asis_* dan last_* diisi server (sinkron ASIS), jadi hanya ada saat membuat baris dummy
export const fromCompany = (p: any, create = false) => ({
  code: text(p.code),
  name: text(p.name),
  address: text(p.address),
  ...(create && { asis_company_id: '', last_synced_at: null, last_updated_by: null }),
})

// ---- Cabang ----
export const toBranch = (r: BranchRow, companyName: string) => ({
  id: r.id,
  companyId: r.company_id,
  code: r.code,
  name: r.name,
  company: companyName,
})
export const fromBranch = (p: any, create = false) => ({
  company_id: p.companyId,
  code: text(p.code),
  name: text(p.name),
  ...(create && { address: '', asis_branch_id: '', last_synced_at: null, last_updated_by: null }),
})

// ---- Posisi ----
export const toPosition = (r: PositionRow) => ({ id: r.id, name: r.name })
export const fromPosition = (p: any) => ({ name: text(p.name) })

// ---- Tipe izin ----
export const toLeaveType = (r: LeaveTypeRow) => ({ id: r.id, name: r.name, description: r.description })
export const fromLeaveType = (p: any, create = false) => ({
  name: text(p.name),
  description: text(p.description),
  ...(create && { is_counted: true }),
})

// ---- FAQ ----
export const toFaq = (r: FaqRow) => ({ id: r.id, question: r.title, answer: r.description, active: r.is_active })
export const fromFaq = (p: any) => ({ title: text(p.question), description: text(p.answer), is_active: p.active ?? true })
// Untuk update sebagian (mis. hanya mengaktifkan/menonaktifkan)
export const fromFaqPatch = (p: any) => ({
  ...('question' in p && { title: text(p.question) }),
  ...('answer' in p && { description: text(p.answer) }),
  ...('active' in p && { is_active: !!p.active }),
})
