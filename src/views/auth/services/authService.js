import { simulate } from '../../../shared/services/api'

const internInfo = {
  position: 'Frontend Developer',
  school: 'SMK Wikrama 1',
  company: 'PT Amazink People Group',
  branch: 'Salatiga',
  location: 'Kantor Pusat',
  period: 'Jan 2026 - Jun 2026',
}

// Dummy accounts. Password for all: password
const accounts = [
  { username: 'superadmin', password: 'password', name: 'Super Admin', role: 'SUPER_ADMIN', status: 'Disetujui' },
  { username: 'hr', password: 'password', name: 'Rina Hartati', role: 'HR', status: 'Disetujui' },
  { username: 'hrassistant', password: 'password', name: 'Dimas Prakoso', role: 'HR_ASSISTANT', status: 'Disetujui' },
  { username: 'andi', nim: '220123456', password: 'password', name: 'Andi Pratama', role: 'INTERNSHIP', status: 'Disetujui', ...internInfo },
  { username: 'budi', nim: '220123457', password: 'password', name: 'Budi Santoso', role: 'INTERNSHIP', status: 'Menunggu', ...internInfo },
  { username: 'tomi', nim: '220123458', password: 'password', name: 'Tomi Wijaya', role: 'INTERNSHIP', status: 'Ditolak', ...internInfo },
]

export const authService = {
  async login({ username, password }) {
    await simulate(null, 600)

    const key = username.trim().toLowerCase()
    const acc = accounts.find((a) => a.username === key || a.nim === key)

    if (!acc || acc.password !== password) throw new Error('Username/NIM atau password salah')
    if (acc.status === 'Menunggu')
      throw new Error('Akun masih menunggu persetujuan admin. Silakan tunggu atau hubungi admin.')
    if (acc.status === 'Ditolak') throw new Error('Akun tidak disetujui. Silakan hubungi admin.')

    const { password: _pw, ...user } = acc
    return user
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
      role: 'INTERNSHIP',
      status: 'Menunggu',
      position: data.position.trim(),
      school: data.school,
      location: data.location,
      company: data.company,
      branch: data.branch,
      phone: data.phone.trim(),
      address: data.address.trim(),
      period: data.period,
    })
  },
}
