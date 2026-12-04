// Pengubah bentuk data API (snake_case, sesuai ERD) ke bentuk yang dipakai halaman sekarang.
// Dipakai di service saat dummy diganti API; halaman tidak perlu diubah banyak.
import type {
  AttendanceRow,
  AttendanceStatus,
  BranchRow,
  CertificateRow,
  CompanyRow,
  InternshipExtensionRow,
  InternshipRow,
  LeaveApprovalRow,
  LeaveRow,
  LocationRow,
  NotificationRecipientRow,
  NotificationRow,
  PositionRow,
  ReportData,
  ReportRow,
  RoleRow,
  SchoolRow,
  UUID,
  UserRow,
} from '../types/db'

const pad = (n: number) => String(n).padStart(2, '0')

// 'YYYY-MM-DD' atau timestamp -> 'YYYY-MM-DD' (tanggal lokal)
export function dateKey(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const d = new Date(value)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// timestamp -> 'HH:mm' (jam lokal); kosong -> '-'
export function timeOf(value: string | null | undefined): string {
  if (!value) return '-'
  const d = new Date(value)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// 'YYYY-MM-DD' + 'HH:mm' -> timestamp ISO; '-' atau kosong -> null
export function toTimestamp(date: string, time: string): string | null {
  return time && time !== '-' ? new Date(`${date}T${time}:00`).toISOString() : null
}

const shortMonth = (value: string) =>
  new Date(`${dateKey(value)}T00:00:00`).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })

const fileNameOf = (path: string | null) => (path ? (path.split('/').pop() ?? '') : '')

// Alamat file di server; basis URL bisa diatur lewat VITE_FILE_BASE_URL
export const fileUrl = (path: string | null | undefined) =>
  path ? `${import.meta.env.VITE_FILE_BASE_URL ?? ''}/${path.replace(/^\/+/, '')}` : undefined

// ---- Akun yang sedang login ----
type Refs = {
  school?: SchoolRow | null
  position?: PositionRow | null
  company?: CompanyRow | null
  branch?: BranchRow | null
  location?: LocationRow | null
}

export function toAuthUser(user: UserRow, role: RoleRow, internship: InternshipRow | null, refs: Refs = {}) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    role: role.code,
    status: user.status,
    permission: role.permission,
    nim: internship?.nim,
    school: refs.school?.name,
    position: refs.position?.name,
    company: refs.company?.name,
    branch: refs.branch?.name,
    location: refs.location?.name,
    period: internship ? `${shortMonth(internship.start_date)} - ${shortMonth(internship.end_date)}` : undefined,
    startDate: internship ? dateKey(internship.start_date) : undefined,
    endDate: internship ? dateKey(internship.end_date) : undefined,
  }
}

// Untuk resolvePeriod / effectivePeriodOf (sertifikat, profil)
export const toPeriodSource = (row: InternshipRow) => ({
  nim: row.nim,
  startDate: dateKey(row.start_date),
  endDate: dateKey(row.end_date),
})

// ---- Perpanjangan kontrak ----
export const toExtension = (row: InternshipExtensionRow, ctx: { nim: string; byName: string }) => ({
  nim: ctx.nim,
  previousEnd: dateKey(row.start_date),
  newEnd: dateKey(row.end_date),
  reason: row.reason,
  by: ctx.byName,
  at: row.created_at,
})

// ---- Izin ----
type LeaveCtx = { typeName: string; name: string; nim: string; approval?: LeaveApprovalRow | null }

export const toLeave = (row: LeaveRow, ctx: LeaveCtx) => ({
  id: row.id,
  name: ctx.name,
  nim: ctx.nim,
  type: ctx.typeName,
  startDate: dateKey(row.start_date),
  endDate: dateKey(row.end_date),
  note: row.note,
  fileName: fileNameOf(row.attachment_path),
  status: row.status,
  reason: ctx.approval?.note ?? '',
})

export const fromLeave = (
  form: { startDate: string; endDate: string; note: string },
  ctx: { userId: UUID; leaveTypeId: UUID },
) => ({
  user_id: ctx.userId,
  leave_type_id: ctx.leaveTypeId,
  start_date: form.startDate,
  end_date: form.endDate,
  note: form.note,
})

// ---- Absensi ----
const evidenceOf = (inside: boolean | null, distance: number | null, photo: string | null) =>
  inside === null ? null : { inside, distance, photo: fileUrl(photo) ?? null }

export const toAttendance = (row: AttendanceRow, ctx: { name?: string; editedByName?: string } = {}) => ({
  id: row.id,
  name: ctx.name ?? '',
  date: dateKey(row.date),
  checkIn: timeOf(row.check_in_at),
  checkOut: timeOf(row.check_out_at),
  status: row.status,
  checkInEvidence: evidenceOf(row.check_in_inside, row.check_in_distance_m, row.check_in_photo_path),
  checkOutEvidence: evidenceOf(row.check_out_inside, row.check_out_distance_m, row.check_out_photo_path),
  editedBy: ctx.editedByName,
  editedAt: row.edited_at ?? undefined,
  editNote: row.edit_note ?? undefined,
})

// Edit jam dan status oleh HR; edited_by dan edited_at diisi server
export const fromAttendanceEdit = (
  date: string,
  edit: { checkIn: string; checkOut: string; status: AttendanceStatus; editNote: string },
) => ({
  check_in_at: toTimestamp(date, edit.checkIn),
  check_out_at: toTimestamp(date, edit.checkOut),
  status: edit.status,
  edit_note: edit.editNote,
})

// ---- Laporan ----
export const toReport = (row: ReportRow) => ({
  id: row.id,
  date: dateKey(row.report_date),
  activities: row.data.activities,
  obstacles: row.data.obstacles,
  solution: row.data.solution,
  environment: row.data.environment,
  content: row.data.activities.join('; '),
  status: row.status,
  reason: row.review_note ?? '',
})

export const fromReport = (payload: ReportData, ctx: { userId: UUID; templateId: UUID; date: string }) => ({
  user_id: ctx.userId,
  template_id: ctx.templateId,
  report_date: ctx.date,
  data: {
    activities: payload.activities,
    obstacles: payload.obstacles,
    solution: payload.solution,
    environment: payload.environment,
  },
})

// ---- Notifikasi ----
// recipientNims: NIM penerima (diabaikan kalau is_broadcast)
export const toNotification = (row: NotificationRow, recipientNims: string[] = []) => ({
  id: row.id,
  type: row.type,
  title: row.title,
  message: row.note,
  createdAt: row.created_at,
  recipients: row.is_broadcast ? null : recipientNims,
  link: row.url ?? undefined,
})

export const toMyNotification = (row: NotificationRow, recipient?: NotificationRecipientRow | null) => ({
  ...toNotification(row),
  read: !!recipient?.read_at,
})

// ---- Sertifikat ----
export const toCertificateSettings = (row: CertificateRow) => ({
  templateId: row.template_id,
  signerName: row.signer_name,
  signerTitle: row.signer_title,
  signatureUrl: fileUrl(row.signature_path),
  stampUrl: fileUrl(row.stamp_path),
})
