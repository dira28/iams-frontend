import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  ClipboardCheck,
  FileText,
  HelpCircle,
  Bell,
  Settings,
  Fingerprint,
  History,
  User, Award } from 'lucide-vue-next'

// `menu` = permission name(s); no `menu` means always visible
export const webMenus = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/attendance', label: 'Absensi', icon: CalendarCheck, menu: 'attendance' },
  { to: '/users', label: 'Kelola User', icon: Users, menu: 'users' },
  { to: '/approval', label: 'Approval', icon: ClipboardCheck, menu: ['approval_device', 'approval_leave'] },
  { to: '/report', label: 'Report', icon: FileText, menu: 'report' },
  { to: '/certificates', label: 'Sertifikat', icon: Award, menu: 'certificate' },
  { to: '/faq', label: 'FAQ', icon: HelpCircle, menu: 'faq' },
  { to: '/notifications', label: 'Notifikasi', icon: Bell, menu: 'notification' },
  { to: '/settings', label: 'Pengaturan', icon: Settings, menu: 'settings' },
]

export const internMenus = [
  { to: '/me', label: 'Absen', icon: Fingerprint, exact: true },
  { to: '/me/recap', label: 'Rekap', icon: History },
  { to: '/me/leave', label: 'Izin', icon: FileText },
  { to: '/me/certificate', label: 'Sertifikat', icon: Award },
  { to: '/me/profile', label: 'Profil', icon: User },
]
