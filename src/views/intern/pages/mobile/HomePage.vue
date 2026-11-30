<script setup lang="ts">
import { computed, ref } from 'vue'
import { PenLine } from 'lucide-vue-next'
import InternHero from '../../components/InternHero.vue'
import ReportModal from '../../components/ReportModal.vue'
import AttendanceButton from '../../components/AttendanceButton.vue'
import LocationStatus from '../../components/LocationStatus.vue'
import BaseButton from '../../../../shared/components/ui/BaseButton.vue'
import StatusBadge from '../../../../shared/components/ui/StatusBadge.vue'
import CameraCaptureModal from '../../../../shared/components/ui/CameraCaptureModal.vue'
import { useAuthStore } from '../../../auth/store/auth'
import { useAttendance } from '../../composables/useAttendance'
import { useNow } from '../../composables/useNow'
import { OFFICE } from '../../config/office'
import { buildStamp } from '../../utils/evidence'
import { formatDate, formatClock } from '../../../../shared/utils/format'

const auth = useAuthStore()
const now = useNow()
const { today, report, history, errorMsg, cooldown, locating, location, stage, checkedOut, locked, load, submit } =
  useAttendance()

const showReport = ref(false)
const showCamera = ref(false)

const dateLabel = computed(() =>
  now.value.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
)
const recent = computed(() => history.value.slice(0, 3))
const cameraTitle = computed(() => (stage.value === 'out' ? 'Foto bukti absen pulang' : 'Foto bukti absen masuk'))
const cameraHint = computed(
  () => `Kamu di luar radius ${OFFICE.radius} m (${location.value?.distance} m dari kantor). Ambil foto langsung sebagai bukti absen.`,
)

async function onMainButton() {
  const result = await submit()
  if (result === 'need-report') showReport.value = true
  if (result === 'need-photo') showCamera.value = true
}

const onPhoto = (photo) => submit(photo)
</script>

<template>
  <InternHero subtitle="Halo," :title="auth.user?.name">
    <p class="mt-1 text-sm text-white/80">{{ dateLabel }}</p>
    <p class="mt-5 text-center text-5xl font-bold tabular-nums tracking-tight">{{ formatClock(now) }}</p>
  </InternHero>

  <div class="px-4 pb-6">
    <LocationStatus variant="card" class="-mt-5" />

    <div class="mt-8">
      <AttendanceButton
        :stage="stage"
        :cooldown="cooldown"
        :disabled="locked"
        :busy-text="locating ? 'Mencari lokasi' : ''"
        @press="onMainButton"
      />

      <div v-if="stage === 'out'" class="mt-4">
        <div v-if="!report" class="flex items-center gap-3 rounded-2xl bg-amber-50 p-3.5 ring-1 ring-amber-100">
          <p class="flex-1 text-sm text-amber-800">Buat laporan aktivitas dulu sebelum absen pulang.</p>
          <BaseButton size="sm" @click="showReport = true"><PenLine class="h-4 w-4" /> Buat</BaseButton>
        </div>
        <div v-else class="flex items-center gap-3 rounded-2xl bg-emerald-50 p-3.5 ring-1 ring-emerald-100">
          <p class="flex-1 text-sm text-emerald-800">Laporan sudah dibuat. Kamu bisa absen pulang.</p>
          <button class="text-sm font-semibold text-emerald-700" @click="showReport = true">Ubah</button>
        </div>
      </div>

      <p v-if="errorMsg" class="mt-3 rounded-xl bg-rose-50 px-3.5 py-3 text-center text-sm text-rose-700">{{ errorMsg }}</p>
    </div>

    <div class="mt-6 grid grid-cols-2 gap-3">
      <div class="m-card p-3.5 text-center">
        <p class="text-xs text-slate-500">Masuk</p>
        <p class="mt-1 text-lg font-bold tabular-nums text-slate-800">{{ today?.checkIn ?? '-' }}</p>
      </div>
      <div class="m-card p-3.5 text-center">
        <p class="text-xs text-slate-500">Pulang</p>
        <p class="mt-1 text-lg font-bold tabular-nums text-slate-800">{{ checkedOut ? today.checkOut : '-' }}</p>
      </div>
    </div>

    <h2 class="mb-3 mt-7 text-sm font-semibold text-slate-800">Aktivitas terakhir</h2>
    <p v-if="!recent.length" class="m-card p-4 text-center text-sm text-slate-400">Belum ada aktivitas absensi</p>
    <ul v-else class="space-y-2.5">
      <li v-for="r in recent" :key="r.id" class="m-card flex items-center justify-between gap-3 p-3.5">
        <div>
          <p class="text-sm font-semibold text-slate-800">{{ formatDate(r.date) }}</p>
          <p class="text-xs text-slate-500">{{ r.checkIn }} - {{ r.checkOut }}</p>
        </div>
        <StatusBadge :status="r.status" />
      </li>
    </ul>
  </div>

  <ReportModal v-model="showReport" :existing="report" @saved="load" />
  <CameraCaptureModal
    v-model="showCamera"
    :title="cameraTitle"
    :hint="cameraHint"
    :stamp="() => buildStamp(auth.user, location)"
    @capture="onPhoto"
  />
</template>
