export type CertificateTemplate = {
  id: string
  name: string
  description: string
  layout: 'diagonal' | 'framed'
  centerX: number
  palette: {
    title: string
    accent: string
    name: string
    text: string
    frame: string
    shapes: [string, string, string, string]
  }
}

const BLUE_CLASSIC: CertificateTemplate = {
  id: 'biru-klasik',
  name: 'Biru Klasik',
  description: 'Bidang diagonal biru dengan medali emas',
  layout: 'diagonal',
  centerX: 696,
  palette: {
    title: '#0569ff',
    accent: '#0569ff',
    name: '#c49a3c',
    text: '#111111',
    frame: '#c49a3c',
    shapes: ['#049dff', '#f2f1ee', '#0569ff', '#0287ff'],
  },
}

const GREEN_ELEGANT: CertificateTemplate = {
  id: 'hijau-elegan',
  name: 'Hijau Elegan',
  description: 'Bidang diagonal hijau dengan medali emas',
  layout: 'diagonal',
  centerX: 696,
  palette: {
    title: '#047857',
    accent: '#059669',
    name: '#b8862b',
    text: '#111111',
    frame: '#b8862b',
    shapes: ['#10b981', '#f2f1ee', '#047857', '#059669'],
  },
}

const GOLD_FRAMED: CertificateTemplate = {
  id: 'emas-bingkai',
  name: 'Emas Bingkai',
  description: 'Bingkai ganda bernuansa emas, bersih dan formal',
  layout: 'framed',
  centerX: 561.5,
  palette: {
    title: '#92661a',
    accent: '#92661a',
    name: '#b8862b',
    text: '#1f2937',
    frame: '#c49a3c',
    shapes: ['#ffffff', '#ffffff', '#ffffff', '#ffffff'],
  },
}

export const CERTIFICATE_TEMPLATES: CertificateTemplate[] = [BLUE_CLASSIC, GREEN_ELEGANT, GOLD_FRAMED]
export const DEFAULT_TEMPLATE_ID = BLUE_CLASSIC.id

export const findTemplate = (id: string): CertificateTemplate =>
  CERTIFICATE_TEMPLATES.find((t) => t.id === id) ?? BLUE_CLASSIC

export const DEFAULT_SIGNER = {
  name: 'Dr. Kusuma Dwi Wikka KS SM.,MM.,C.PS',
  title: 'Human Resources Manager',
}
