import type { TodayRow } from '../types'

const PABELAN = 'SMK Negeri 1 Pabelan'
const UNGARAN = 'SMK Negeri H.Moenadi Ungaran'
const KUDUS = 'SMK Raden Umar Said Kudus'
const SALATIGA = 'SMK Negeri 1 Salatiga'

const person = (
  name: string,
  nim: string,
  school: string,
  checkIn: string | null,
  checkOut: string | null,
  hasReport: boolean,
  onLeave = false,
): TodayRow => ({ name, nim, school, position: '', checkIn, checkOut, hasReport, onLeave, demo: true })

// Sample interns so the monitor can be reviewed with many rows
export const DEMO_ROWS: TodayRow[] = [
  person('Bagas Prakoso', '220123471', PABELAN, null, null, false, true),
  person('Citra Lestari', '220123460', UNGARAN, '07:52', null, false),
  person('Dewi Anggraini', '220123461', UNGARAN, '08:24', null, false),
  person('Eko Prasetyo', '220123470', KUDUS, null, null, false),
  person('Fajar Nugroho', '220123472', KUDUS, '07:48', '17:05', true),
  person('Gita Permata', '220123473', SALATIGA, '07:59', null, true),
  person('Hana Safitri', '220123474', SALATIGA, null, null, false),
  person('Irfan Maulana', '220123475', PABELAN, '08:41', null, false),
  person('Jihan Aulia', '220123476', UNGARAN, '07:55', '17:01', true),
  person('Kevin Wijaya', '220123477', KUDUS, '07:50', null, true),
  person('Laras Ayu', '220123478', PABELAN, null, null, false, true),
  person('Mario Setiawan', '220123479', SALATIGA, '08:12', null, false),
  person('Nadia Putri', '220123480', UNGARAN, null, null, false),
  person('Oscar Hidayat', '220123481', KUDUS, '07:45', '16:58', true),
  person('Putri Maharani', '220123482', SALATIGA, '08:05', null, false),
  person('Rizky Ramadhan', '220123483', PABELAN, null, null, false),
  person('Salsa Nabila', '220123484', UNGARAN, '07:58', null, false),
  person('Tegar Wicaksono', '220123485', KUDUS, '07:51', '17:10', true),
  person('Vina Oktaviani', '220123486', SALATIGA, null, null, false, true),
  person('Yoga Pratama', '220123487', PABELAN, '07:57', null, false),
]
