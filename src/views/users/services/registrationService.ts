import { simulate } from '../../../shared/services/api'
import { authService } from '../../auth/services/authService'
import { deviceService } from '../../device/services/deviceService'
import { notificationService } from '../../notification/services/notificationService'

export const registrationService = {
  getPending: () => simulate(authService.listAccounts({ role: 'INTERNSHIP', status: 'Menunggu' })),

  // Satu persetujuan berlaku untuk akun dan perangkat yang dipakai mendaftar
  approve(username) {
    const acc = authService.setAccountStatus(username, 'Disetujui')
    deviceService.setStatusByNim(acc.nim, 'Disetujui')
    notificationService.add({
      type: 'account',
      title: 'Akun dan perangkat disetujui',
      message: `Akun ${acc.name} (NIM ${acc.nim}) beserta perangkat yang dipakai mendaftar disetujui. Sudah bisa login dan absen.`,
    })
    return simulate(null)
  },

  reject(username, reason) {
    const acc = authService.setAccountStatus(username, 'Ditolak', reason)
    deviceService.setStatusByNim(acc.nim, 'Ditolak', reason)
    notificationService.add({
      type: 'account',
      title: 'Pendaftaran ditolak',
      message: `Pendaftaran ${acc.name} (NIM ${acc.nim}) ditolak. Alasan: ${reason}`,
    })
    return simulate(null)
  },
}
