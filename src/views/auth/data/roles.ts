export const roleLabels: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  HR: 'HR',
  HR_ASSISTANT: 'HR Assistant',
  INTERNSHIP: 'Peserta Magang',
}

// Kelompok role dihitung ulang dari daftar role (lihat syncRoleGroups), jadi route dan homeFor
// ikut berubah saat role baru dibuat. Array diubah di tempat (tidak diganti) supaya
// meta.roles di router tetap menunjuk ke array yang sama.

// Web admin
export const ADMIN_ROLES: string[] = ['SUPER_ADMIN', 'HR', 'HR_ASSISTANT']
// Area peserta magang (SUPER_ADMIN boleh membuka untuk melihat tampilan peserta)
export const INTERN_ROLES: string[] = ['SUPER_ADMIN', 'INTERNSHIP']

let defaultRole = 'INTERNSHIP'
// Role yang otomatis diberikan ke akun yang baru mendaftar
export const getDefaultRole = () => defaultRole

export const homeFor = (role) => (ADMIN_ROLES.includes(role) ? '/' : '/me')

type RoleInfo = { role: string; label: string; webAdmin: boolean; isDefault?: boolean }

export function syncRoleGroups(list: RoleInfo[]) {
  Object.keys(roleLabels).forEach((k) => delete roleLabels[k])
  list.forEach((r) => (roleLabels[r.role] = r.label))

  ADMIN_ROLES.splice(0, ADMIN_ROLES.length, ...list.filter((r) => r.webAdmin).map((r) => r.role))
  INTERN_ROLES.splice(0, INTERN_ROLES.length, 'SUPER_ADMIN', ...list.filter((r) => !r.webAdmin).map((r) => r.role))
  defaultRole = list.find((r) => r.isDefault)?.role ?? 'INTERNSHIP'
}
