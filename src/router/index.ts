// @ts-nocheck
import { defineAsyncComponent, defineComponent, h } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layouts/MainLayout.vue'
import InternLayout from '../views/intern/layouts/InternLayout.vue'
import AuthLayout from '../layouts/AuthLayout.vue'
import { useAuthStore } from '../views/auth/store/auth'
import { useLayoutMode } from '../views/intern/composables/useLayoutMode'
import { usePermission } from '../views/settings/composables/usePermission'
import { ADMIN_ROLES, INTERN_ROLES, homeFor } from '../views/auth/data/roles'

const modePage = (mobile, desktop) =>
  defineComponent({
    setup() {
      const { mode } = useLayoutMode()
      const Mobile = defineAsyncComponent(mobile)
      const Desktop = defineAsyncComponent(desktop)
      return () => h(mode.value === 'desktop' ? Desktop : Mobile)
    },
  })

const routes = [
  {
    path: '/login',
    component: AuthLayout,
    children: [
      { path: '', name: 'login', component: () => import('../views/auth/pages/LoginPage.vue'), meta: { title: 'Masuk' } },
    ],
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../views/auth/pages/RegisterPage.vue'),
    meta: { title: 'Daftar' },
  },

  {
    path: '/',
    component: MainLayout,
    meta: { roles: ADMIN_ROLES },
    children: [
      { path: '', name: 'dashboard', component: () => import('../views/dashboard/pages/DashboardPage.vue'), meta: { title: 'Dashboard' } },
      { path: 'attendance', name: 'attendance', component: () => import('../views/attendance/pages/AttendancePage.vue'), meta: { title: 'Absensi', menu: 'attendance' } },
      { path: 'users', name: 'users', component: () => import('../views/users/pages/UserPage.vue'), meta: { title: 'Kelola User', menu: 'users' } },
      { path: 'master-data', redirect: '/master-data/schools' },
      { path: 'master-data/:entity', name: 'master-data', component: () => import('../views/master/pages/MasterDataPage.vue'), meta: { title: 'Master Data', menu: 'master_data' } },
      { path: 'approval', name: 'approval', component: () => import('../views/approval/pages/ApprovalPage.vue'), meta: { title: 'Approval', menu: ['approval_device', 'approval_leave'] } },
      { path: 'report', name: 'report', component: () => import('../views/report/pages/ReportPage.vue'), meta: { title: 'Report', menu: 'report' } },
      { path: 'faq', name: 'faq', component: () => import('../views/faq/pages/FaqPage.vue'), meta: { title: 'FAQ', menu: 'faq' } },
      { path: 'notifications', name: 'notifications', component: () => import('../views/notification/pages/NotificationPage.vue'), meta: { title: 'Notifikasi', menu: 'notification' } },
      { path: 'certificates', name: 'certificates', component: () => import('../views/certificate/pages/CertificatePage.vue'), meta: { title: 'Sertifikat', menu: 'certificate' } },
      { path: 'trash', name: 'trash', component: () => import('../views/trash/pages/TrashPage.vue'), meta: { title: 'Data Terhapus', menu: ['master_data', 'faq', 'users'] } },
      { path: 'settings', name: 'settings', component: () => import('../views/settings/pages/RolePermissionPage.vue'), meta: { title: 'Role & Permission', menu: 'settings' } },
    ],
  },

  {
    path: '/me',
    component: InternLayout,
    meta: { roles: INTERN_ROLES },
    children: [
      {
        path: '',
        name: 'me-home',
        meta: { title: 'Absen' },
        component: modePage(() => import('../views/intern/pages/mobile/HomePage.vue'), () => import('../views/intern/pages/HomePage.vue')),
      },
      {
        path: 'recap',
        name: 'me-recap',
        meta: { title: 'Rekap' },
        component: modePage(() => import('../views/intern/pages/mobile/RecapPage.vue'), () => import('../views/intern/pages/HistoryPage.vue')),
      },
      {
        path: 'leave',
        name: 'me-leave',
        meta: { title: 'Izin' },
        component: modePage(() => import('../views/intern/pages/mobile/LeavePage.vue'), () => import('../views/intern/pages/LeavePage.vue')),
      },
      {
        path: 'certificate',
        name: 'me-certificate',
        meta: { title: 'Sertifikat' },
        component: modePage(() => import('../views/intern/pages/mobile/CertificatePage.vue'), () => import('../views/intern/pages/CertificatePage.vue')),
      },
      {
        path: 'notifications',
        name: 'me-notifications',
        meta: { title: 'Notifikasi' },
        component: modePage(() => import('../views/intern/pages/mobile/NotificationPage.vue'), () => import('../views/intern/pages/NotificationPage.vue')),
      },
      {
        path: 'profile',
        name: 'me-profile',
        meta: { title: 'Profil' },
        component: modePage(() => import('../views/intern/pages/mobile/ProfilePage.vue'), () => import('../views/intern/pages/ProfilePage.vue')),
      },
    ],
  },

  { path: '/m/:pathMatch(.*)*', redirect: '/me' },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.name === 'login' || to.name === 'register') return auth.isLoggedIn ? homeFor(auth.user.role) : true
  if (!auth.isLoggedIn) return { name: 'login' }

  const roles = to.meta.roles
  if (roles && !roles.includes(auth.user.role)) return homeFor(auth.user.role)

  const { canAny } = usePermission()
  if (to.meta.menu && !canAny(to.meta.menu)) return homeFor(auth.user.role)
})

export default router
