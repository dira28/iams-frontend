<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { CheckCircle2, User, Building2, KeyRound, Smartphone, ShieldCheck, Clock, Fingerprint } from 'lucide-vue-next'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import { authService } from '../services/authService'
import { deviceService } from '../../device/services/deviceService'
import { masterDataService } from '../../master/services/masterDataService'
import { formatDate } from '../../../shared/utils/format'

const schools = masterDataService.names('schools')
const locations = masterDataService.names('locations')
const positions = masterDataService.names('positions')
const companies = masterDataService.names('companies')
const branches = masterDataService.names('branches')

const form = reactive({
  name: '',
  nim: '',
  position: positions[0] ?? '',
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

const thisDevice = deviceService.describeThis().device

const confirmError = computed(() =>
  (form.confirm || errors.confirm) && form.confirm !== form.password ? 'Password tidak sama' : '',
)
const confirmMatches = computed(() => !!form.confirm && form.confirm === form.password)

// Kelengkapan: hanya kolom yang harus diisi sendiri (pilihan dropdown sudah punya nilai awal)
const TRACKED = ['name', 'nim', 'phone', 'address', 'startDate', 'endDate', 'username', 'password', 'confirm']
const progress = computed(() =>
  Math.round((TRACKED.filter((k) => String(form[k]).trim() !== '').length / TRACKED.length) * 100),
)

const strength = computed(() => {
  const p = form.password
  if (!p) return 0
  let s = 0
  if (p.length >= 6) s++
  if (p.length >= 10) s++
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++
  return Math.max(1, s)
})
const STRENGTH_LABEL = ['', 'Lemah', 'Cukup', 'Baik', 'Kuat']
const STRENGTH_COLOR = ['bg-slate-200', 'bg-rose-500', 'bg-amber-500', 'bg-sky-500', 'bg-emerald-500']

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

const BENEFITS = [
  { icon: Fingerprint, title: 'Absen dengan lokasi dan foto bukti', text: 'Masuk dan pulang tercatat otomatis, lengkap dengan validasi radius kantor.' },
  { icon: ShieldCheck, title: 'Satu persetujuan HR', text: 'Akun dan perangkat yang kamu pakai mendaftar disetujui sekaligus.' },
  { icon: Clock, title: 'Laporan dan rekap rapi', text: 'Laporan harian dan riwayat kehadiranmu tersimpan di satu tempat.' },
]
</script>

<template>
  <div class="relative min-h-dvh overflow-hidden bg-gradient-to-br from-brand-50 via-white to-sky-50">
    <div class="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
    <div class="pointer-events-none absolute -bottom-28 -right-24 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl" />

    <div class="relative mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-12 lg:py-14">
      <!-- Panel kiri -->
      <aside class="lg:sticky lg:top-14 lg:self-start">
        <div class="flex items-center gap-2.5">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-500 text-lg font-bold text-white shadow-lg shadow-brand-600/30">I</div>
          <span class="text-xl font-bold text-slate-800">IAMS</span>
        </div>

        <h1 class="mt-6 text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">
          Mulai magangmu
          <span class="bg-gradient-to-r from-brand-600 to-sky-500 bg-clip-text text-transparent">bersama IAMS</span>
        </h1>
        <p class="mt-3 text-slate-600">Daftar sekali, lalu absen dan buat laporan harian langsung dari perangkatmu.</p>

        <ul class="mt-8 hidden space-y-5 lg:block">
          <li v-for="b in BENEFITS" :key="b.title" class="flex gap-3.5">
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-card ring-1 ring-slate-100">
              <component :is="b.icon" class="h-5 w-5" />
            </span>
            <div>
              <p class="text-sm font-semibold text-slate-800">{{ b.title }}</p>
              <p class="mt-0.5 text-xs leading-relaxed text-slate-500">{{ b.text }}</p>
            </div>
          </li>
        </ul>

        <div v-if="!done" class="mt-8 hidden rounded-2xl bg-white/70 p-4 shadow-card ring-1 ring-white/70 backdrop-blur lg:block">
          <div class="flex items-center justify-between text-sm">
            <span class="font-medium text-slate-700">Kelengkapan data</span>
            <span class="font-bold text-brand-600">{{ progress }}%</span>
          </div>
          <div class="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-100">
            <div class="h-full rounded-full bg-gradient-to-r from-brand-600 to-sky-500 transition-all duration-300" :style="{ width: progress + '%' }" />
          </div>
        </div>
      </aside>

      <!-- Kanan -->
      <div>
        <!-- Sukses -->
        <div
          v-if="done"
          class="rounded-3xl bg-white/80 p-8 text-center shadow-xl shadow-brand-600/5 ring-1 ring-white/70 backdrop-blur sm:p-10"
        >
          <div class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg shadow-emerald-500/30">
            <CheckCircle2 class="h-10 w-10" />
          </div>
          <h2 class="mt-5 text-2xl font-bold text-slate-800">Pendaftaran terkirim</h2>
          <p class="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Akun dan perangkat yang kamu pakai ({{ thisDevice }}) diperiksa HR sekaligus. Kamu bisa login dan absen dari perangkat ini setelah disetujui.
          </p>

          <ol class="mx-auto mt-8 max-w-sm space-y-4 text-left">
            <li class="flex items-center gap-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 class="h-5 w-5" /></span>
              <span class="text-sm font-medium text-slate-700">Data pendaftaran terkirim</span>
            </li>
            <li class="flex items-center gap-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600"><Clock class="h-5 w-5" /></span>
              <span class="text-sm font-medium text-slate-700">HR memeriksa akun dan perangkatmu</span>
            </li>
            <li class="flex items-center gap-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400"><Fingerprint class="h-5 w-5" /></span>
              <span class="text-sm text-slate-400">Login dan mulai absen</span>
            </li>
          </ol>

          <RouterLink to="/login" class="btn btn-primary mt-8 inline-flex">Kembali ke halaman login</RouterLink>
        </div>

        <!-- Form -->
        <form
          v-else
          class="rounded-3xl bg-white/80 p-5 shadow-xl shadow-brand-600/5 ring-1 ring-white/70 backdrop-blur sm:p-8"
          @submit.prevent="submit"
        >
          <h2 class="text-xl font-bold text-slate-800">Daftar Peserta Magang</h2>
          <p class="mt-1 text-sm text-slate-500">Isi data dirimu. Akun aktif setelah disetujui Admin/HR.</p>

          <div class="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100 lg:hidden">
            <div class="h-full rounded-full bg-gradient-to-r from-brand-600 to-sky-500 transition-all duration-300" :style="{ width: progress + '%' }" />
          </div>

          <p v-if="serverError" class="mt-4 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700">{{ serverError }}</p>

          <!-- 1. Data diri -->
          <div class="mb-4 mt-7 flex items-center gap-3">
            <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-500 text-white shadow-sm"><User class="h-5 w-5" /></span>
            <div>
              <h3 class="font-semibold text-slate-800">Data diri</h3>
              <p class="text-xs text-slate-500">Sesuai identitas sekolah atau kampusmu</p>
            </div>
          </div>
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

          <!-- 2. Penempatan -->
          <div class="mb-4 mt-8 flex items-center gap-3">
            <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-500 text-white shadow-sm"><Building2 class="h-5 w-5" /></span>
            <div>
              <h3 class="font-semibold text-slate-800">Penempatan magang</h3>
              <p class="text-xs text-slate-500">Tempat dan periode magangmu</p>
            </div>
          </div>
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
            <BaseInput v-model="form.position" label="Posisi magang" as="select" :error="errors.position">
              <option v-for="p in positions" :key="p">{{ p }}</option>
            </BaseInput>
            <BaseInput v-model="form.startDate" label="Tanggal mulai" type="date" :error="errors.startDate" />
            <BaseInput v-model="form.endDate" label="Tanggal selesai" type="date" :error="errors.endDate" />
          </div>

          <!-- 3. Akun -->
          <div class="mb-4 mt-8 flex items-center gap-3">
            <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-500 text-white shadow-sm"><KeyRound class="h-5 w-5" /></span>
            <div>
              <h3 class="font-semibold text-slate-800">Akun</h3>
              <p class="text-xs text-slate-500">Dipakai untuk login</p>
            </div>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <BaseInput v-model="form.username" label="Username" autocomplete="username" :error="errors.username" />
            </div>
            <div>
              <BaseInput v-model="form.password" label="Password" type="password" autocomplete="new-password" :error="errors.password" />
              <div v-if="form.password" class="mt-2">
                <div class="flex gap-1.5">
                  <span
                    v-for="n in 4"
                    :key="n"
                    class="h-1.5 flex-1 rounded-full transition-colors"
                    :class="n <= strength ? STRENGTH_COLOR[strength] : 'bg-slate-200'"
                  />
                </div>
                <p class="mt-1 text-xs text-slate-500">Kekuatan: <b>{{ STRENGTH_LABEL[strength] }}</b></p>
              </div>
            </div>
            <div>
              <BaseInput v-model="form.confirm" label="Ulangi password" type="password" autocomplete="new-password" :error="confirmError" />
              <p v-if="confirmMatches" class="mt-1.5 flex items-center gap-1 text-xs font-medium text-emerald-600">
                <CheckCircle2 class="h-3.5 w-3.5" /> Password cocok
              </p>
            </div>
          </div>

          <div class="mt-6 flex items-start gap-3 rounded-2xl bg-sky-50 p-3.5 text-sm text-sky-800 ring-1 ring-sky-100">
            <Smartphone class="mt-0.5 h-5 w-5 shrink-0" />
            <p>Perangkat ini (<b>{{ thisDevice }}</b>) ikut didaftarkan dan disetujui HR bersama akunmu.</p>
          </div>

          <BaseButton type="submit" block class="mt-7 !min-h-12 !text-base" :loading="saving">Kirim Pendaftaran</BaseButton>

          <p class="mt-4 text-center text-sm text-slate-500">
            Sudah punya akun?
            <RouterLink to="/login" class="font-semibold text-brand-600 hover:text-brand-700">Masuk</RouterLink>
          </p>
        </form>
      </div>
    </div>
  </div>
</template>
