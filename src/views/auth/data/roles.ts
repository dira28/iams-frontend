export const roleLabels = {
  SUPER_ADMIN: 'Super Admin',
  HR: 'HR',
  HR_ASSISTANT: 'HR Assistant',
  INTERNSHIP: 'Peserta Magang',
}

// Web admin
export const ADMIN_ROLES = ['SUPER_ADMIN', 'HR', 'HR_ASSISTANT']
// Area peserta magang (SUPER_ADMIN boleh membuka untuk melihat tampilan peserta)
export const INTERN_ROLES = ['SUPER_ADMIN', 'INTERNSHIP']

export const homeFor = (role) => (ADMIN_ROLES.includes(role) ? '/' : '/me')
