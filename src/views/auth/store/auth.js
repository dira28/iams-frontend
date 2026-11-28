import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { authService } from '../services/authService'
import { roleLabels } from '../data/roles'

const KEY = 'iams_user'

function readUser() {
  try {
    const u = JSON.parse(localStorage.getItem(KEY) || 'null')
    return u && roleLabels[u.role] ? u : null // abaikan data lama dengan role yang sudah tidak ada
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(readUser())

  const isLoggedIn = computed(() => !!user.value)
  const roleLabel = computed(() => roleLabels[user.value?.role] ?? '')

  async function login(payload) {
    user.value = await authService.login(payload)
    localStorage.setItem(KEY, JSON.stringify(user.value))
    return user.value
  }

  function logout() {
    user.value = null
    localStorage.removeItem(KEY)
  }

  return { user, isLoggedIn, roleLabel, login, logout }
})
