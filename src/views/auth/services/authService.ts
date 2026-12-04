import { simulate } from '../../../shared/services/api'
import { ADMIN_ROLES, getDefaultRole } from '../data/roles'

const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString()

const internInfo = {
  position: 'Frontend Developer',
  school: 'SMK Wikrama 1',
  company: 'PT Amazink People Group',
  branch: 'Salatiga',
  location: 'Kantor Pusat',
  period: 'Jan 2026 - Jun 2026',
}

// Dummy accounts. Password for all: password
const accounts: any[] = [
  { username: 'superadmin', password: 'password', name: 'Super Admin', role: 'SUPER_ADMIN', status: 'Disetujui' },
  { username: 'hr', password: 'password', name: 'Rina Hartati', role: 'HR', status: 'Disetujui' },
  { username: 'hrassistant', password: 'password', name: 'Dimas Prakoso', role: 'HR_ASSISTANT', status: 'Disetujui' },
  { username: 'andi', nim: '220123456', password: 'password', name: 'Andi Pratama', role: 'INTERNSHIP', status: 'Disetujui', ...internInfo },
  { username: 'budi', nim: '220123457', password: 'password', name: 'Budi Santoso', role: 'INTERNSHIP', status: 'Menunggu', phone: '081234567890', registeredAt: ago(5), ...internInfo },
  { username: 'tomi', nim: '220123458', password: 'password', name: 'Tomi Wijaya', role: 'INTERNSHIP', status: 'Ditolak', rejectReason: 'Data NIM tidak sesuai', ...internInfo },
]

const toPublic = ({ password: _password, ...account }) => account

export const authService = {
  async login({ username, password }) {
    await simulate(null, 600)

    const key = username.trim().toLowerCase()
    const acc = accounts.find((a) => a.username === key || a.nim === key)

    if (!acc || acc.password !== password) throw new Error('Username/NIM atau password salah')
    if (acc.status === 'Menunggu')
      throw new Error('Akun masih menunggu persetujuan admin. Silakan tunggu atau hubungi admin.')
    if (acc.status === 'Ditolak')
      throw new Error(`Akun tidak disetujui${acc.rejectReason ? `: ${acc.rejectReason}` : ''}. Silakan hubungi admin.`)

    return toPublic(acc)
  },

  async register(data) {
    await simulate(null, 700)

    const username = data.username.trim().toLowerCase()
    const nim = data.nim.trim()
    if (accounts.some((a) => a.username === username)) throw new Error('Username sudah dipakai')
    if (accounts.some((a) => a.nim === nim)) throw new Error('NIM sudah terdaftar')

    accounts.push({
      username,
      nim,
      password: data.password,
      name: data.name.trim(),
      role: getDefaultRole(), // role default dari Pengaturan (Is Default)
      status: 'Menunggu',
      position: data.position.trim(),
      school: data.school,
      location: data.location,
      company: data.company,
      branch: data.branch,
      phone: data.phone.trim(),
      address: data.address.trim(),
      period: data.period,
      registeredAt: new Date().toISOString(),
    })
  },

  // Peserta = akun yang rolenya tanpa akses Web Admin (termasuk role default kustom)
  listInterns({ status }: { status?: string } = {}) {
    return accounts.filter((a) => !ADMIN_ROLES.includes(a.role) && (!status || a.status === status)).map(toPublic)
  },

  listAccounts({ role, status }: { role?: string; status?: string } = {}) {
    return accounts.filter((a) => (!role || a.role === role) && (!status || a.status === status)).map(toPublic)
  },

  setAccountStatus(username, status, reason = '') {
    const acc = accounts.find((a) => a.username === username)
    if (!acc) throw new Error('Akun tidak ditemukan')
    Object.assign(acc, { status, rejectReason: status === 'Ditolak' ? reason : '' })
    return toPublic(acc)
  },
}
