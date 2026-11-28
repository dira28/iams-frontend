// @ts-nocheck
import { defineAsyncComponent, defineComponent, h } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layouts/MainLayout.vue'
import InternLayout from '../layouts/InternLayout.vue'
import AuthLayout from '../layouts/AuthLayout.vue'
import { useAuthStore } from '../stores/auth'
import { useLayoutMode } from '../composables/useLayoutMode'
import { usePermission } from '../composables/usePermission'
import { ADMIN_ROLES, INTERN_ROLES, homeFor } from '../data/roles'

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
      { path: '', name: 'login', component: () => import('../pages/auth/LoginPage.vue'), meta: { title: 'Masuk' } },
    ],
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../pages/auth/RegisterPage.vue'),
    meta: { title: 'Daftar' },
  },

  {
    path: '/',
    component: MainLayout,
    meta: { roles: ADMIN_ROLES },
    children: [
      { path: '', name: 'dashboard', component: () => import('../pages/dashboard/DashboardPage.vue'), meta: { title: 'Dashboard' } },
      { path: 'attendance', name: 'attendance', component: () => import('../pages/attendance/AttendancePage.vue'), meta: { title: 'Absensi', menu: 'attendance' } },
      { path: 'users', name: 'users', component: () => import('../pages/users/UserPage.vue'), meta: { title: 'Kelola User', menu: 'users' } },
      { path: 'approval', name: 'approval', component: () => import('../pages/approval/ApprovalPage.vue'), meta: { title: 'Approval', menu: ['approval_device', 'approval_leave'] } },
      { path: 'report', name: 'report', component: () => import('../pages/report/ReportPage.vue'), meta: { title: 'Report', menu: 'report' } },
      { path: 'faq', name: 'faq', component: () => import('../pages/faq/FaqPage.vue'), meta: { title: 'FAQ', menu: 'faq' } },
      { path: 'notifications', name: 'notifications', component: () => import('../pages/notification/NotificationPage.vue'), meta: { title: 'Notifikasi', menu: 'notification' } },
      { path: 'settings', name: 'settings', component: () => import('../pages/settings/RolePermissionPage.vue'), meta: { title: 'Role & Permission', menu: 'settings' } },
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
        component: modePage(() => import('../pages/intern/mobile/HomePage.vue'), () => import('../pages/intern/HomePage.vue')),
      },
      {
        path: 'recap',
        name: 'me-recap',
        meta: { title: 'Rekap' },
        component: modePage(() => import('../pages/intern/mobile/RecapPage.vue'), () => import('../pages/intern/HistoryPage.vue')),
      },
      {
        path: 'leave',
        name: 'me-leave',
        meta: { title: 'Izin' },
        component: modePage(() => import('../pages/intern/mobile/LeavePage.vue'), () => import('../pages/intern/LeavePage.vue')),
      },
      {
        path: 'profile',
        name: 'me-profile',
        meta: { title: 'Profil' },
        component: modePage(() => import('../pages/intern/mobile/ProfilePage.vue'), () => import('../pages/intern/ProfilePage.vue')),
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
