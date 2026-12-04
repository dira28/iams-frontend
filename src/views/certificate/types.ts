export type CertificateData = {
  name: string
  school: string
  code: string
  templateId: string
  periodLabel: string
  signerName: string
  signerTitle: string
  // Gambar tanda tangan dan cap kantor (data URL), opsional
  signatureUrl?: string
  stampUrl?: string
}

export type CertificateSettings = {
  templateId: string
  signerName: string
  signerTitle: string
  signatureUrl?: string
  stampUrl?: string
}

// One per approved intern, built from the intern's own data
export type InternCertificate = CertificateData & {
  nim: string
  startDate: string | null
  endDate: string | null
  finished: boolean
  customized: boolean
}
