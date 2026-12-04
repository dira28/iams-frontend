// 'YYYY-MM-DD' -> 'dd/mm/yyyy'
export const formatNumericDate = (iso: string): string => {
  const [y, m, d] = iso.split('-')
  return y && m && d ? `${d}/${m}/${y}` : iso
}
