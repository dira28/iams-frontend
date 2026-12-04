export type NotificationType = 'account' | 'device' | 'leave' | 'reminder' | 'info'

export type NotificationItem = {
  id: number
  type: NotificationType
  title: string
  message: string
  createdAt: string
  // null = semua peserta, selain itu daftar NIM penerima
  recipients: string[] | null
  link?: string
}

// Notifikasi dari sisi peserta, dengan status sudah dibaca
export type MyNotification = NotificationItem & { read: boolean }

export type NotificationInput = {
  type: NotificationType
  title: string
  message: string
  recipients?: string[] | null
  link?: string
}

export type Recipient = {
  nim: string
  name: string
  school: string
}
