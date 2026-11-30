import { simulate } from '../../../shared/services/api'
import { authService } from '../../auth/services/authService'
import { notificationService } from '../../notification/services/notificationService'

export const registrationService = {
  getPending: () => simulate(authService.listAccounts({ role: 'INTERNSHIP', status: 'Menunggu' })),

  approve(username) {
    const acc = authService.setAccountStatus(username, 'Disetujui')
    notificationService.add({
      type: 'account',
      title: 'Akun berhasil dibuat',
      message: `Akun ${acc.name} (NIM ${acc.nim}) disetujui dan sudah bisa dipakai untuk login.`,
    })
    return simulate(null)
  },

  reject(username, reason) {
    const acc = authService.setAccountStatus(username, 'Ditolak', reason)
    notificationService.add({
      type: 'account',
      title: 'Pendaftaran ditolak',
      message: `Pendaftaran ${acc.name} (NIM ${acc.nim}) ditolak. Alasan: ${reason}`,
    })
    return simulate(null)
  },
}
