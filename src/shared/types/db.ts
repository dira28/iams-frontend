// Tipe baris database sesuai ERD "iams" (snake_case, seperti response API).
// [usulan] = tabel atau kolom yang belum ada di ERD dan diusulkan ditambah.

export type UUID = string
type Timestamps = { created_at: string; updated_at: string }

export type ApprovalStatus = 'Menunggu' | 'Disetujui' | 'Ditolak'
export type AttendanceStatus = 'Hadir' | 'Terlambat' | 'Izin' | 'Alpha'
export type NotificationType = 'account' | 'device' | 'leave' | 'reminder' | 'info'

// ---- Master data ----
export type SchoolRow = { id: UUID; name: string; address: string } & Timestamps
export type LocationRow = { id: UUID; name: string; longitude: number; latitude: number; radius_m: number /* [usulan] */ } & Timestamps
export type PositionRow = { id: UUID; name: string } & Timestamps // [usulan] tabel baru
export type CompanyRow = {
  id: UUID
  asis_company_id: string
  code: string
  name: string
  address: string
  last_synced_at: string | null
  last_updated_by: UUID | null
} & Timestamps
export type BranchRow = {
  id: UUID
  asis_branch_id: string
  company_id: UUID
  code: string
  name: string
  address: string
  last_synced_at: string | null
  last_updated_by: UUID | null
} & Timestamps
export type LeaveTypeRow = { id: UUID; name: string; description: string /* [usulan] */; is_counted: boolean /* [usulan] */ } & Timestamps

// ---- Peserta dan akun ----
export type InternshipRow = {
  id: UUID
  name: string
  nim: string
  no_hp: string
  address: string
  location_id: UUID
  school_id: UUID
  position_id: UUID // [usulan]
  company_id: UUID
  branch_id: UUID
  start_date: string
  end_date: string
  max_leave_days: number | null // [usulan] batas izin khusus
} & Timestamps

export type InternshipExtensionRow = {
  id: UUID
  internship_id: UUID
  start_date: string // tanggal selesai lama
  end_date: string // tanggal selesai baru
  reason: string
  created_by: UUID // [usulan]
} & Timestamps

export type RoleRow = {
  id: UUID
  code: string // [usulan] SUPER_ADMIN, HR, HR_ASSISTANT, INTERNSHIP, atau kode role baru
  name: string
  description: string // [usulan]
  permission: Record<string, string[]> // menu -> daftar aksi
  is_system: boolean // [usulan]
  is_default: boolean // [usulan] role otomatis untuk pendaftar baru (hanya satu)
} & Timestamps

export type UserRow = {
  id: UUID
  username: string
  name: string // [usulan]
  internship_id: UUID | null
  role_id: UUID // [usulan]
  status: ApprovalStatus // [usulan] status pendaftaran akun
  is_active: boolean // [usulan]
  approved_by: UUID | null // [usulan]
  reject_reason: string | null // [usulan]
} & Timestamps

export type DeviceRow = {
  id: UUID
  user_id: UUID
  device_name: string
  device_uuid: string
  source: 'registration' | 'additional' // [usulan]
  status: ApprovalStatus
  approved_at: string | null
  approved_by: UUID | null
  approval_note: string | null
} & Timestamps

// ---- Absensi ---- ([usulan] tabel baru)
export type AttendanceRow = {
  id: UUID
  user_id: UUID
  location_id: UUID | null
  date: string
  check_in_at: string | null
  check_out_at: string | null
  status: AttendanceStatus
  check_in_lat: number | null
  check_in_lng: number | null
  check_in_distance_m: number | null
  check_in_inside: boolean | null
  check_in_photo_path: string | null
  check_out_lat: number | null
  check_out_lng: number | null
  check_out_distance_m: number | null
  check_out_inside: boolean | null
  check_out_photo_path: string | null
  leave_id: UUID | null
  edited_by: UUID | null
  edited_at: string | null
  edit_note: string | null
} & Timestamps

// ---- Izin ----
export type LeaveRow = {
  id: UUID
  user_id: UUID
  leave_type_id: UUID
  start_date: string
  end_date: string
  note: string
  attachment_path: string | null // [usulan]
  status: ApprovalStatus
} & Timestamps

export type LeaveApprovalRow = {
  id: UUID
  leave_id: UUID
  approver_id: UUID
  status: ApprovalStatus
  note: string | null
} & Timestamps

// ---- Laporan ----
export type ReportData = { activities: string[]; obstacles: string; solution: string; environment: string[] }

export type ReportRow = {
  id: UUID
  template_id: UUID
  user_id: UUID
  report_date: string
  data: ReportData
  status: ApprovalStatus // di ERD masih Boolean, diusulkan jadi enum
  reviewed_by: UUID | null // [usulan]
  reviewed_at: string | null // [usulan]
  review_note: string | null // [usulan]
} & Timestamps

export type ReportEditRequestRow = {
  id: UUID
  report_id: UUID
  requested_by: UUID
  reason: string
  status: ApprovalStatus
  reviewed_by: UUID | null
  review_note: string | null
  reviewed_at: string | null
  created_at: string
} // [usulan] tabel baru

// ---- Notifikasi ----
export type NotificationRow = {
  id: UUID
  type: NotificationType // [usulan]
  title: string
  note: string
  url: string | null
  is_broadcast: boolean // [usulan] true = semua peserta
  created_by: UUID | null // [usulan]
} & Timestamps

export type NotificationRecipientRow = { id: UUID; notification_id: UUID; user_id: UUID; read_at: string | null } // [usulan] tabel baru

// ---- Sertifikat ----
export type CertificateTemplateRow = { id: UUID; name: string; file_path: string } & Timestamps // [usulan] tabel baru
export type CertificateRow = {
  id: UUID
  internship_id: UUID // [usulan]
  template_id: UUID // [usulan]
  certificate_no: string // [usulan]
  signer_name: string // [usulan]
  signer_title: string // [usulan]
  signature_path: string | null // [usulan]
  stamp_path: string | null // [usulan]
  issued_at: string // [usulan]
} & Timestamps

export type FaqRow = {
  id: UUID
  title: string
  description: string
  url: string | null
  photo: string | null
  sort_order: number // [usulan] urutan tampil FAQ
  is_active: boolean
} & Timestamps

// Pengaturan umum: leave.default_days, leave.exclude_sick, device.max_per_user [usulan]
export type SettingRow = { key: string; value: unknown; updated_by: UUID | null; updated_at: string }
