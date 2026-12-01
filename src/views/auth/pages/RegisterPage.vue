<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { CheckCircle2 } from 'lucide-vue-next'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import { authService } from '../services/authService'
import { deviceService } from '../../device/services/deviceService'
import { schools, locations, companies, branches } from '../data/masterData'
import { formatDate } from '../../../shared/utils/format'

const form = reactive({
  name: '',
  nim: '',
  position: '',
  school: schools[0],
  location: locations[0],
  phone: '',
  address: '',
  company: companies[0],
  branch: branches[0],
  startDate: '',
  endDate: '',
  username: '',
  password: '',
  confirm: '',
})

const errors = reactive<Record<string, any>>({})
const saving = ref(false)
const done = ref(false)
const serverError = ref('')

const confirmError = computed(() =>
  (form.confirm || errors.confirm) && form.confirm !== form.password ? 'Password tidak sama' : '',
)
const confirmMatches = computed(() => !!form.confirm && form.confirm === form.password)

function validate() {
  const e = {
    name: form.name.trim() ? '' : 'Nama wajib diisi',
    nim: /^\d{5,}$/.test(form.nim.trim()) ? '' : 'NIM harus berupa angka',
    position: form.position.trim() ? '' : 'Posisi wajib diisi',
    phone: /^[0-9+]{9,15}$/.test(form.phone.trim()) ? '' : 'No. HP tidak valid',
    address: form.address.trim() ? '' : 'Alamat wajib diisi',
    startDate: form.startDate ? '' : 'Tanggal mulai wajib diisi',
    endDate: !form.endDate ? 'Tanggal selesai wajib diisi' : form.endDate < form.startDate ? 'Tidak boleh sebelum tanggal mulai' : '',
    username: /^[a-z0-9._]{4,}$/i.test(form.username.trim()) ? '' : 'Minimal 4 karakter (huruf, angka, titik, underscore)',
    password: form.password.length >= 6 ? '' : 'Minimal 6 karakter',
    confirm: form.confirm === form.password ? '' : 'Password tidak sama',
  }
  Object.assign(errors, e)
  return Object.values(e).every((v) => !v)
}

async function submit() {
  serverError.value = ''
  if (!validate()) return
  saving.value = true
  try {
    await authService.register({
      ...form,
      period: `${formatDate(form.startDate)} - ${formatDate(form.endDate)}`,
    })
    deviceService.addRegistration({ name: form.name.trim(), nim: form.nim.trim() })
    done.value = true
  } catch (e) {
    serverError.value = e.message
  }
  saving.value = false
}
</script>

<template>
  <div class="min-h-dvh bg-slate-50 px-4 py-8">
    <div class="mx-auto w-full max-w-2xl">
      <div class="mb-6 flex items-center gap-2">
        <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 font-bold text-white">I</div>
        <span class="text-xl font-bold text-slate-800">IAMS</span>
      </div>

      <div v-if="done" class="rounded-2xl bg-white p-8 text-center shadow-card ring-1 ring-slate-100">
        <CheckCircle2 class="mx-auto h-14 w-14 text-emerald-500" />
        <h1 class="mt-4 text-xl font-bold text-slate-800">Pendaftaran terkirim</h1>
        <p class="mt-2 text-sm text-slate-500">
          Data kamu sedang diperiksa Admin/HR. Perangkat yang kamu pakai untuk mendaftar ikut diperiksa. Kamu bisa login dan absen dari perangkat ini setelah disetujui.
        </p>
        <RouterLink to="/login" class="btn btn-primary mt-6 inline-flex">Kembali ke halaman login</RouterLink>
      </div>

      <form v-else class="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-100 sm:p-8" @submit.prevent="submit">
        <h1 class="text-xl font-bold text-slate-800">Daftar Peserta Magang</h1>
        <p class="mt-1 text-sm text-slate-500">Isi data dirimu untuk diajukan. Akun aktif setelah disetujui Admin/HR.</p>

        <p v-if="serverError" class="mt-4 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">{{ serverError }}</p>

        <h2 class="mb-3 mt-6 text-sm font-semibold text-slate-800">Data diri</h2>
        <div class="grid gap-4 sm:grid-cols-2">
          <BaseInput v-model="form.name" label="Nama lengkap" :error="errors.name" />
          <BaseInput v-model="form.nim" label="NIM" inputmode="numeric" :error="errors.nim" />
          <BaseInput v-model="form.school" label="Asal sekolah" as="select">
            <option v-for="s in schools" :key="s">{{ s }}</option>
          </BaseInput>
          <BaseInput v-model="form.phone" label="No. HP" type="tel" :error="errors.phone" />
          <div class="sm:col-span-2">
            <BaseInput v-model="form.address" label="Alamat" :error="errors.address" />
          </div>
        </div>

        <h2 class="mb-3 mt-6 text-sm font-semibold text-slate-800">Penempatan magang</h2>
        <div class="grid gap-4 sm:grid-cols-2">
          <BaseInput v-model="form.company" label="Perusahaan" as="select">
            <option v-for="c in companies" :key="c">{{ c }}</option>
          </BaseInput>
          <BaseInput v-model="form.branch" label="Cabang" as="select">
            <option v-for="b in branches" :key="b">{{ b }}</option>
          </BaseInput>
          <BaseInput v-model="form.location" label="Lokasi" as="select">
            <option v-for="l in locations" :key="l">{{ l }}</option>
          </BaseInput>
          <BaseInput v-model="form.position" label="Posisi magang" :error="errors.position" />
          <BaseInput v-model="form.startDate" label="Tanggal mulai" type="date" :error="errors.startDate" />
          <BaseInput v-model="form.endDate" label="Tanggal selesai" type="date" :error="errors.endDate" />
        </div>

        <h2 class="mb-3 mt-6 text-sm font-semibold text-slate-800">Akun</h2>
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="sm:col-span-2">
            <BaseInput v-model="form.username" label="Username" autocomplete="username" :error="errors.username" />
          </div>
          <BaseInput v-model="form.password" label="Password" type="password" autocomplete="new-password" :error="errors.password" />
          <div>
            <BaseInput v-model="form.confirm" label="Ulangi password" type="password" autocomplete="new-password" :error="confirmError" />
            <p v-if="confirmMatches" class="mt-1.5 flex items-center gap-1 text-xs font-medium text-emerald-600">
              <CheckCircle2 class="h-3.5 w-3.5" /> Password cocok
            </p>
          </div>
        </div>

        <BaseButton type="submit" block class="mt-7" :loading="saving">Kirim Pendaftaran</BaseButton>

        <p class="mt-4 text-center text-sm text-slate-500">
          Sudah punya akun?
          <RouterLink to="/login" class="font-semibold text-brand-600 hover:text-brand-700">Masuk</RouterLink>
        </p>
      </form>
    </div>
  </div>
</template>
