import { Crown, Users, UserCog, GraduationCap, Shield } from 'lucide-vue-next'

export const roleMeta = {
  SUPER_ADMIN: { icon: Crown, tone: 'bg-amber-50 text-amber-600', description: 'Akses penuh dan pengelolaan seluruh sistem' },
  HR: { icon: Users, tone: 'bg-sky-50 text-sky-600', description: 'Kelola peserta magang, approval, report, dan monitoring' },
  HR_ASSISTANT: { icon: UserCog, tone: 'bg-violet-50 text-violet-600', description: 'Membantu operasional HR sesuai permission' },
  INTERNSHIP: { icon: GraduationCap, tone: 'bg-emerald-50 text-emerald-600', description: 'Akses peserta magang melalui aplikasi absensi' },
  default: { icon: Shield, tone: 'bg-slate-100 text-slate-600', description: 'Role kustom' },
}
