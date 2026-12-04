import { computed, onMounted, ref } from 'vue'
import { User, Briefcase, Award, Smartphone } from 'lucide-vue-next'
import { useDevice } from '../../device/composables/useDevice'
import { certificateService } from '../../certificate/services/certificateService'
import { useProfileData } from './useProfileData'

const pick = (list: any[], pattern: RegExp) => list.find((d) => pattern.test(d.label))?.value

// Bagian-bagian halaman Profil beserta ringkasan satu baris di judulnya
export function useProfileSections() {
  const { auth, personal, internship } = useProfileData()
  const { used, maxDevices, limitReached, refresh: refreshDevices } = useDevice()

  const open = ref('personal') // Data Diri terbuka lebih dulu
  const certificate = ref<any>(null)

  onMounted(async () => {
    refreshDevices()
    try {
      certificate.value = await certificateService.getMine()
    } catch {
      certificate.value = null
    }
  })

  const items = computed(() => {
    const u: any = auth.user ?? {}
    const periode = pick(internship.value, /periode/i)
    const finished = !!certificate.value?.finished

    return [
      {
        key: 'personal',
        title: 'Data Diri',
        icon: User,
        tone: 'bg-sky-50 text-sky-600',
        summary: [u.nim && `NIM ${u.nim}`, u.school].filter(Boolean).join(' | ') || 'Nama, NIM, username, dan asal sekolah',
      },
      {
        key: 'internship',
        title: 'Biodata Magang',
        icon: Briefcase,
        tone: 'bg-violet-50 text-violet-600',
        summary: [u.position, periode].filter(Boolean).join(' | ') || 'Posisi, penempatan, dan periode magang',
      },
      {
        key: 'certificate',
        title: 'Sertifikat',
        icon: Award,
        tone: 'bg-amber-50 text-amber-600',
        summary: finished
          ? 'Sertifikat siap dilihat dan diunduh'
          : certificate.value
            ? 'Tersedia setelah masa magang selesai'
            : 'Sertifikat magangmu',
        badge: finished ? 'Siap' : undefined,
        badgeTone: 'badge-success',
      },
      {
        key: 'devices',
        title: 'Perangkat',
        icon: Smartphone,
        tone: 'bg-emerald-50 text-emerald-600',
        summary: `${used.value} dari ${maxDevices.value} perangkat terdaftar`,
        badge: limitReached.value ? 'Penuh' : undefined,
        badgeTone: 'badge-warning',
      },
    ]
  })

  return { auth, personal, internship, items, open }
}
