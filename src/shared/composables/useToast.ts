import { createApp } from 'vue'
import ToastHost from '../components/ui/ToastHost.vue'
import { toasts, dismiss } from './toastState'

const DURATION = 3500
const MAX_VISIBLE = 4

let seq = 0
let hostMounted = false

// The host mounts itself on first use, so no layout needs to include it
function ensureHost() {
  if (hostMounted) return
  const el = document.createElement('div')
  document.body.appendChild(el)
  createApp(ToastHost).mount(el)
  hostMounted = true
}

function push(type, message) {
  ensureHost()
  const id = ++seq
  toasts.value = [...toasts.value, { id, type, message }].slice(-MAX_VISIBLE)
  setTimeout(() => dismiss(id), DURATION)
}

export function useToast() {
  return {
    success: (message) => push('success', message),
    danger: (message) => push('danger', message),
    info: (message) => push('info', message),
    // Result of an approve/reject action
    decision: (approved, subject) =>
      push(approved ? 'success' : 'danger', `${subject} berhasil ${approved ? 'disetujui' : 'ditolak'}`),
  }
}
