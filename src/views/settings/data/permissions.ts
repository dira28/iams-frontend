export const permissionMenus = [
  { name: 'attendance', label: 'Absensi', actions: ['view'] },
  { name: 'users', label: 'Kelola User', actions: ['view', 'create', 'edit', 'delete'] },
  { name: 'master_data', label: 'Master Data', actions: ['view', 'create', 'edit', 'delete'] },
  { name: 'approval_device', label: 'Approval Device', actions: ['view', 'approve', 'reject'] },
  { name: 'approval_leave', label: 'Approval Izin', actions: ['view', 'approve', 'reject'] },
  { name: 'report', label: 'Report', actions: ['view', 'approve', 'reject'] },
  { name: 'faq', label: 'FAQ', actions: ['view', 'create', 'edit', 'delete'] },
  { name: 'notification', label: 'Notifikasi', actions: ['view', 'create'] },
  { name: 'certificate', label: 'Sertifikat', actions: ['view', 'create', 'edit', 'delete'] },
  { name: 'settings', label: 'Role & Permission', actions: ['view', 'edit'] },
]

export const actionLabels = {
  view: 'View',
  create: 'Create',
  edit: 'Edit',
  delete: 'Delete',
  approve: 'Approve',
  reject: 'Reject',
}

const build = (grant) =>
  permissionMenus.map((m) => ({
    name: m.name,
    enabled: !!grant[m.name],
    access: Object.fromEntries(m.actions.map((a) => [a, grant[m.name]?.includes(a) ?? false])),
  }))

const all = (skip = []) =>
  Object.fromEntries(permissionMenus.filter((m) => !skip.includes(m.name)).map((m) => [m.name, m.actions]))

// Matriks permission kosong (untuk role baru)
export const emptyMenus = () => build({})

// isDefault: role yang otomatis diberikan ke pendaftar baru (hanya satu)
export const defaultRoles = [
  { role: 'SUPER_ADMIN', label: 'Super Admin', webAdmin: true, isSystem: true, isDefault: false, menus: build(all()) },
  { role: 'HR', label: 'HR', webAdmin: true, isSystem: true, isDefault: false, menus: build(all(['settings'])) },
  {
    role: 'HR_ASSISTANT',
    label: 'HR Assistant',
    webAdmin: true,
    isSystem: true,
    isDefault: false,
    menus: build({
      attendance: ['view'],
      users: ['view'],
      master_data: ['view'],
      approval_device: ['view'],
      approval_leave: ['view'],
      report: ['view'],
      faq: ['view'],
      notification: ['view'],
    }),
  },
  { role: 'INTERNSHIP', label: 'Internship', webAdmin: false, isSystem: true, isDefault: true, menus: build({}) },
]
