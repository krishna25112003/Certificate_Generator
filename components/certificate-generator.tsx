"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { FileUpload } from "@/components/file-upload"
import { ExcelParser } from "@/components/excel-parser"
import { CertificatePreview } from "@/components/certificate-preview"
import { DownloadSection } from "@/components/download-section"
import { Upload, FileSpreadsheet, Award, Download } from "lucide-react"

type Step = "upload" | "preview" | "generate" | "download"

interface ParticipantData {
  name: string
  [key: string]: string
}

export function CertificateGenerator() {
  const [currentStep, setCurrentStep] = useState<Step>("upload")
  const [excelFile, setExcelFile] = useState<File | null>(null)
  const [templateFile, setTemplateFile] = useState<File | null>(null)
  const [participants, setParticipants] = useState<ParticipantData[]>([])
  const [generationProgress, setGenerationProgress] = useState(0)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)

  const steps = [
    { id: "upload", title: "Upload Files", icon: Upload },
    { id: "preview", title: "Preview Data", icon: FileSpreadsheet },
    { id: "generate", title: "Generate Certificates", icon: Award },
    { id: "download", title: "Download ZIP", icon: Download },
  ]

  const currentStepIndex = steps.findIndex((step) => step.id === currentStep)

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Progress Steps */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => {
              const Icon = step.icon
              const isActive = index === currentStepIndex
              const isCompleted = index < currentStepIndex

              return (
                <div key={step.id} className="flex items-center">
                  <div
                    className={`
                    flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors
                    ${
                      isActive
                        ? "bg-primary border-primary text-primary-foreground"
                        : isCompleted
                          ? "bg-secondary border-secondary text-secondary-foreground"
                          : "bg-muted border-border text-muted-foreground"
                    }
                  `}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`ml-2 text-sm font-medium ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                    {step.title}
                  </span>
                  {index < steps.length - 1 && (
                    <div className={`w-16 h-0.5 mx-4 ${isCompleted ? "bg-secondary" : "bg-border"}`} />
                  )}
                </div>
              )
            })}
          </div>
          <Progress value={(currentStepIndex / (steps.length - 1)) * 100} className="w-full" />
        </CardContent>
      </Card>

      {/* Step Content */}
      {currentStep === "upload" && (
        <FileUpload
          excelFile={excelFile}
          templateFile={templateFile}
          onExcelFileChange={setExcelFile}
          onTemplateFileChange={setTemplateFile}
          onNext={() => setCurrentStep("preview")}
        />
      )}

      {currentStep === "preview" && excelFile && (
        <ExcelParser
          file={excelFile}
          participants={participants}
          onParticipantsChange={setParticipants}
          onNext={() => setCurrentStep("generate")}
          onBack={() => setCurrentStep("upload")}
        />
      )}

      {currentStep === "generate" && templateFile && participants.length > 0 && (
        <CertificatePreview
          templateFile={templateFile}
          participants={participants}
          progress={generationProgress}
          onProgressChange={setGenerationProgress}
          onComplete={(url) => {
            setDownloadUrl(url)
            setCurrentStep("download")
          }}
          onBack={() => setCurrentStep("preview")}
        />
      )}

      {currentStep === "download" && downloadUrl && (
        <DownloadSection
          downloadUrl={downloadUrl}
          participantCount={participants.length}
          onReset={() => {
            setCurrentStep("upload")
            setExcelFile(null)
            setTemplateFile(null)
            setParticipants([])
            setGenerationProgress(0)
            setDownloadUrl(null)
          }}
        />
      )}
    </div>
  )
}
