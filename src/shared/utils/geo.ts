const EARTH_RADIUS_M = 6371000
const toRad = (deg) => (deg * Math.PI) / 180

const GEO_ERRORS = {
  1: 'Izin lokasi ditolak. Aktifkan izin lokasi di browser lalu coba lagi.',
  2: 'Lokasi tidak bisa ditentukan. Pastikan GPS atau koneksi aktif.',
  3: 'Pencarian lokasi terlalu lama. Coba lagi.',
}

// Haversine distance in meters
export function distanceMeters(a, b) {
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return Math.round(2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h)))
}

export function getCurrentPosition(options = { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Browser tidak mendukung lokasi.'))
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude, accuracy: Math.round(coords.accuracy) }),
      (err) => reject(new Error(GEO_ERRORS[err.code] ?? GEO_ERRORS[2])),
      options,
    )
  })
}
