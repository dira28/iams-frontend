import { HeartPulse, ClipboardList, Plane, User, Tag } from 'lucide-vue-next'

export const leaveTypes = [
  { value: 'Sakit', icon: HeartPulse, tone: 'bg-rose-50 text-rose-600', description: 'Kondisi kesehatan, lampirkan surat jika ada' },
  { value: 'Izin', icon: ClipboardList, tone: 'bg-sky-50 text-sky-600', description: 'Berhalangan hadir dengan alasan tertentu' },
  { value: 'Cuti', icon: Plane, tone: 'bg-amber-50 text-amber-600', description: 'Libur terencana di luar hari kerja' },
  { value: 'Keperluan Pribadi', icon: User, tone: 'bg-violet-50 text-violet-600', description: 'Urusan keluarga atau pribadi' },
  { value: 'Lainnya', icon: Tag, tone: 'bg-slate-100 text-slate-600', description: 'Alasan lain yang tidak tercantum' },
]

export const leaveTypeMeta = Object.fromEntries(leaveTypes.map((t) => [t.value, t]))
