import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  Database,
  ClipboardCheck,
  FileText,
  HelpCircle,
  Bell,
  Settings,
  Fingerprint,
  History,
  User, Award, Trash2 } from 'lucide-vue-next'

// `menu` = permission name(s); no `menu` means always visible
export const webMenus = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/attendance', label: 'Absensi', icon: CalendarCheck, menu: 'attendance' },
  { to: '/users', label: 'Kelola User', icon: Users, menu: 'users' },
  {
    to: '/master-data',
    label: 'Master Data',
    icon: Database,
    menu: 'master_data',
    // Sub-menu; slug sama dengan views/master/data/entities.ts
    children: [
      { to: '/master-data/schools', label: 'Sekolah' },
      { to: '/master-data/locations', label: 'Lokasi' },
      { to: '/master-data/companies', label: 'Perusahaan' },
      { to: '/master-data/branches', label: 'Cabang' },
      { to: '/master-data/positions', label: 'Posisi' },
      { to: '/master-data/leave-types', label: 'Tipe Izin' },
    ],
  },
  { to: '/approval', label: 'Approval', icon: ClipboardCheck, menu: ['approval_device', 'approval_leave'] },
  { to: '/report', label: 'Report', icon: FileText, menu: 'report' },
  { to: '/certificates', label: 'Sertifikat', icon: Award, menu: 'certificate' },
  { to: '/faq', label: 'FAQ', icon: HelpCircle, menu: 'faq' },
  { to: '/notifications', label: 'Notifikasi', icon: Bell, menu: 'notification' },
  { to: '/trash', label: 'Data Terhapus', icon: Trash2, menu: ['master_data', 'faq', 'users'] },
  { to: '/settings', label: 'Pengaturan', icon: Settings, menu: 'settings' },
]

export const internMenus = [
  { to: '/me', label: 'Absen', icon: Fingerprint, exact: true },
  { to: '/me/recap', label: 'Rekap', icon: History },
  { to: '/me/leave', label: 'Izin', icon: FileText },
  { to: '/me/certificate', label: 'Sertifikat', icon: Award },
  { to: '/me/notifications', label: 'Notifikasi', icon: Bell },
  { to: '/me/profile', label: 'Profil', icon: User },
]
