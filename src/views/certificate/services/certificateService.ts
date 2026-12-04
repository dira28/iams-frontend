import { simulate } from '../../../shared/services/api'
import { authService } from '../../auth/services/authService'
import { useAuthStore } from '../../auth/store/auth'
import { DEFAULT_SIGNER, DEFAULT_TEMPLATE_ID } from '../data/certificateTemplates'
import { formatPeriod, isFinished, resolvePeriod, toKey, type PeriodSource } from '../utils/period'
import type { CertificateSettings, InternCertificate } from '../types'

// Account typing lives in authService; only these fields are read here
type AccountLike = PeriodSource & { nim?: string; name: string; school?: string }

let defaults: CertificateSettings = {
  templateId: DEFAULT_TEMPLATE_ID,
  signerName: DEFAULT_SIGNER.name,
  signerTitle: DEFAULT_SIGNER.title,
}
let overrides: Record<string, CertificateSettings> = {}

// Deterministic code per intern (FNV-1a), so no issuing step is needed.
// Dummy until the backend provides the real number.
function makeCode(nim: string, year: number): string {
  let h = 0x811c9dc5
  for (const ch of nim) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0
  const hex = h.toString(16).toUpperCase().padStart(8, '0')
  return `APG-INT-${year}-${hex.slice(0, 4)}-${hex.slice(4)}`
}

function build(a: AccountLike): InternCertificate {
  const nim = a.nim ?? ''
  const period = resolvePeriod(a)
  const s = overrides[nim] ?? defaults
  return {
    nim,
    name: a.name,
    school: a.school ?? '-',
    code: makeCode(nim, (period?.end ?? new Date()).getFullYear()),
    templateId: s.templateId,
    signerName: s.signerName,
    signerTitle: s.signerTitle,
    signatureUrl: s.signatureUrl,
    stampUrl: s.stampUrl,
    periodLabel: period ? formatPeriod(period) : '-',
    startDate: period ? toKey(period.start) : null,
    endDate: period ? toKey(period.end) : null,
    finished: period ? isFinished(period) : false,
    customized: nim in overrides,
  }
}

function approvedInterns(): InternCertificate[] {
  const accounts = authService.listInterns({ status: 'Disetujui' }) as unknown as AccountLike[]
  return accounts.map(build).sort((a, b) => a.name.localeCompare(b.name, 'id'))
}

export const certificateService = {
  getAll: () => simulate(approvedInterns()),

  getDefaults: () => simulate({ ...defaults }),

  // Logged-in intern; the page decides what to show from `finished`
  getMine: () => {
    const nim = useAuthStore().user?.nim
    return simulate(approvedInterns().find((c) => c.nim === nim) ?? null)
  },

  saveDefaults(settings: CertificateSettings, applyToAll: boolean) {
    defaults = { ...settings }
    if (applyToAll) overrides = {}
    return simulate(null)
  },

  saveFor(nim: string, settings: CertificateSettings) {
    overrides = { ...overrides, [nim]: { ...settings } }
    return simulate(null)
  },

  resetFor(nim: string) {
    const { [nim]: _removed, ...rest } = overrides
    overrides = rest
    return simulate(null)
  },
}
