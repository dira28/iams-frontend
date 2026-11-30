<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import { useAuthStore } from '../store/auth'
import { homeFor } from '../data/roles'

const router = useRouter()
const auth = useAuthStore()
const loading = ref(false)
const error = ref('')
const form = reactive({ username: '', password: '' })

const demoAccounts = [
  { label: 'Super Admin', username: 'superadmin' },
  { label: 'HR', username: 'hr' },
  { label: 'HR Assistant', username: 'hrassistant' },
  { label: 'Peserta Magang', username: 'andi' },
]

async function submit() {
  error.value = ''
  if (!form.username.trim() || !form.password) {
    error.value = 'Username/NIM dan password wajib diisi'
    return
  }
  loading.value = true
  try {
    const user = await auth.login({ username: form.username, password: form.password })
    router.push(homeFor(user.role))
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

function fillDemo(acc) {
  form.username = acc.username
  form.password = 'password'
  error.value = ''
}
</script>

<template>
  <div class="card w-full max-w-md">
    <div class="card-body !p-6 sm:!p-8">
      <div class="mb-6 text-center">
        <div
          class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-xl font-bold text-white">
          I</div>
        <h2 class="text-xl font-bold text-slate-800">Selamat datang</h2>
        <p class="mt-1 text-sm text-slate-500">Masuk ke Internship Attendance Management System</p>
      </div>

      <form class="space-y-4" @submit.prevent="submit">
        <p v-if="error" class="rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">{{ error }}</p>
        <BaseInput v-model="form.username" label="Username / NIM" placeholder="Masukkan username atau NIM" />
        <BaseInput v-model="form.password" label="Password" type="password" placeholder="Masukkan password" />
        <BaseButton type="submit" block :loading="loading">Masuk</BaseButton>
      </form>

      <p class="mt-4 text-center text-sm text-slate-500">
        Belum punya akun?
        <RouterLink to="/register" class="font-semibold text-brand-600 hover:text-brand-700">Daftar</RouterLink>
      </p>

      <!-- Hanya untuk tahap dummy, hapus saat login asli sudah terhubung -->
      <div class="mt-6 rounded-xl bg-slate-50 p-4">
        <p class="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Akun demo (password: password)</p>
        <div class="grid grid-cols-2 gap-2">
          <BaseButton v-for="acc in demoAccounts" :key="acc.username" variant="secondary" size="sm"
            @click="fillDemo(acc)">
            {{ acc.label }}
          </BaseButton>
        </div>
        <p class="mt-3 text-xs text-slate-500">
          Coba juga <b>budi</b> (akun menunggu persetujuan) dan <b>tomi</b> (akun ditolak).
        </p>
      </div>
    </div>
  </div>
</template>