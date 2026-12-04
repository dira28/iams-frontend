import { computed } from 'vue'
import { useAuthStore } from '../../auth/store/auth'
import { effectivePeriodOf, periodTextFor } from '../../users/services/contractService'
import { isFinished } from '../../certificate/utils/period'

export const PROFILE_TABS = [
  { value: 'personal', label: 'Data Diri' },
  { value: 'internship', label: 'Biodata Magang' },
  { value: 'certificate', label: 'Sertifikat' },
  { value: 'devices', label: 'Perangkat' },
]

const DAY = 864e5

// Status magang dari periode (sudah memperhitungkan perpanjangan kontrak)
function internshipStatus(user: any): string {
  const period = effectivePeriodOf(user)
  if (!period) return ''
  if (isFinished(period)) return 'Selesai'
  const today = new Date()
  const left = Math.round((period.end.getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) / DAY)
  return left <= 0 ? 'Berlangsung, hari terakhir' : `Berlangsung, sisa ${left} hari`
}

export function useProfileData() {
  const auth = useAuthStore()

  const personal = computed(() => {
    const u: any = auth.user ?? {}
    return [
      { label: 'Nama', value: u.name },
      { label: 'NIM', value: u.nim },
      { label: 'Username', value: u.username },
      { label: 'Asal Sekolah', value: u.school },
      { label: 'Role', value: auth.roleLabel },
    ]
  })

  const internship = computed(() => {
    const u: any = auth.user ?? {}
    return [
      { label: 'Posisi', value: u.position },
      { label: 'Perusahaan', value: u.company },
      { label: 'Cabang', value: u.branch },
      { label: 'Lokasi', value: u.location },
      { label: 'Periode Magang', value: periodTextFor(u) },
      { label: 'Status Magang', value: internshipStatus(u) },
    ]
  })

  return { auth, personal, internship }
}
