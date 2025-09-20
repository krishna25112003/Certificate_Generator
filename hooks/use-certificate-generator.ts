"use client"

import { useState, useCallback } from "react"

interface ParticipantData {
  name: string
  [key: string]: string
}

type GenerationStep = "upload" | "preview" | "generate" | "download"

export function useCertificateGenerator() {
  const [currentStep, setCurrentStep] = useState<GenerationStep>("upload")
  const [excelFile, setExcelFile] = useState<File | null>(null)
  const [templateFile, setTemplateFile] = useState<File | null>(null)
  const [participants, setParticipants] = useState<ParticipantData[]>([])
  const [generationProgress, setGenerationProgress] = useState(0)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)

  const resetGenerator = useCallback(() => {
    setCurrentStep("upload")
    setExcelFile(null)
    setTemplateFile(null)
    setParticipants([])
    setGenerationProgress(0)
    setDownloadUrl(null)
  }, [])

  const goToStep = useCallback((step: GenerationStep) => {
    setCurrentStep(step)
  }, [])

  const canProceedFromUpload = excelFile && templateFile
  const canProceedFromPreview = participants.length > 0

  return {
    // State
    currentStep,
    excelFile,
    templateFile,
    participants,
    generationProgress,
    downloadUrl,

    // Actions
    setExcelFile,
    setTemplateFile,
    setParticipants,
    setGenerationProgress,
    setDownloadUrl,
    resetGenerator,
    goToStep,

    // Computed
    canProceedFromUpload,
    canProceedFromPreview,
  }
}
