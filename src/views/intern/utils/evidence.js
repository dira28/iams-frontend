import { OFFICE } from '../config/office'

export const evidenceNote = (evidence) => {
  if (!evidence) return ''
  return evidence.inside ? 'Dalam radius kantor' : `Di luar radius (${evidence.distance} m), foto terlampir`
}

// Text lines burned into the proof photo
export function buildStamp(user, location) {
  const time = new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' })
  return [user?.name ?? '-', time, `${OFFICE.name} | ${location?.distance ?? '-'} m dari kantor`]
}
