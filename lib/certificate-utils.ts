// Utility functions for certificate generation

export interface CertificateConfig {
  namePosition: {
    x: number
    y: number
  }
  fontSize: number
  fontFamily: string
  color: string
}

export const defaultCertificateConfig: CertificateConfig = {
  namePosition: { x: 50, y: 60 },
  fontSize: 48,
  fontFamily: "Arial",
  color: "#000000",
}

export const validateExcelFile = (file: File): boolean => {
  const validTypes = [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
    "text/csv",
  ]
  return validTypes.includes(file.type)
}

export const validateTemplateFile = (file: File): boolean => {
  const validTypes = ["application/pdf", "image/png", "image/jpeg", "image/jpg"]
  return validTypes.includes(file.type)
}

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
}

export const sanitizeFilename = (name: string): string => {
  return name
    .replace(/[^a-zA-Z0-9]/g, "_")
    .replace(/_+/g, "_")
    .trim()
}
