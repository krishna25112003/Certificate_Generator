"use client"

import type React from "react"

import { useEffect, useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Award, Download, Settings, Eye } from "lucide-react"

interface ParticipantData {
  name: string
  [key: string]: string
}

interface CertificatePreviewProps {
  templateFile: File
  participants: ParticipantData[]
  progress: number
  onProgressChange: (progress: number) => void
  onComplete: (downloadUrl: string) => void
  onBack: () => void
}

interface NamePosition {
  x: number
  y: number
  fontSize: number
  fontFamily: string
  color: string
}

export function CertificatePreview({
  templateFile,
  participants,
  progress,
  onProgressChange,
  onComplete,
  onBack,
}: CertificatePreviewProps) {
  const [templateUrl, setTemplateUrl] = useState<string>("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [namePosition, setNamePosition] = useState<NamePosition>({
    x: 50,
    y: 60,
    fontSize: 48,
    fontFamily: "Arial",
    color: "#000000",
  })
  const [previewName, setPreviewName] = useState("John Doe")
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [templateImage, setTemplateImage] = useState<HTMLImageElement | null>(null)

  useEffect(() => {
    loadTemplate()
  }, [templateFile])

  useEffect(() => {
    if (templateImage) {
      drawPreview()
    }
  }, [templateImage, namePosition, previewName])

  const loadTemplate = async () => {
    try {
      console.log("[v0] Loading template file:", templateFile.name, templateFile.type)

      const url = URL.createObjectURL(templateFile)
      setTemplateUrl(url)

      const img = new Image()
      img.crossOrigin = "anonymous"
      img.onload = () => {
        console.log("[v0] Image template loaded:", img.width, img.height)
        setTemplateImage(img)
      }
      img.onerror = (error) => {
        console.error("[v0] Error loading image template:", error)
        alert("Error loading template image. Please ensure the file is a valid PNG or JPG image.")
      }
      img.src = url
    } catch (error) {
      console.error("[v0] Error loading template:", error)
      alert("Error loading template: " + (error as Error).message)
    }
  }

  const drawPreview = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx || !templateImage) return

    // Set canvas size to match template
    canvas.width = templateImage.width
    canvas.height = templateImage.height

    // Draw template
    ctx.drawImage(templateImage, 0, 0)

    // Draw name
    ctx.font = `${namePosition.fontSize}px ${namePosition.fontFamily}`
    ctx.fillStyle = namePosition.color
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"

    const x = (namePosition.x / 100) * canvas.width
    const y = (namePosition.y / 100) * canvas.height

    ctx.fillText(previewName, x, y)
  }

  const generateCertificates = async () => {
    if (!templateImage) {
      console.error("[v0] Template image not loaded")
      alert("Template image is not loaded. Please wait for the template to load or try uploading again.")
      return
    }

    console.log("[v0] Starting certificate generation for", participants.length, "participants")
    console.log("[v0] Template image ready:", templateImage.width, "x", templateImage.height)
    setIsGenerating(true)
    onProgressChange(0)

    try {
      const generatedCertificates: Blob[] = []

      for (let i = 0; i < participants.length; i++) {
        const participant = participants[i]
        console.log("[v0] Generating certificate", i + 1, "of", participants.length)

        // Create certificate for this participant
        const certificateBlob = await generateSingleCertificate(participant.name)
        generatedCertificates.push(certificateBlob)

        // Update progress
        const progressPercent = ((i + 1) / participants.length) * 100
        onProgressChange(progressPercent)

        // Small delay to show progress
        await new Promise((resolve) => setTimeout(resolve, 100))
      }

      console.log("[v0] All certificates generated, creating ZIP file")

      // Create ZIP file
      const zipBlob = await createZipFile(generatedCertificates, participants)
      const downloadUrl = URL.createObjectURL(zipBlob)

      console.log("[v0] ZIP file created successfully")
      onComplete(downloadUrl)
    } catch (error) {
      console.error("[v0] Error generating certificates:", error)
      alert("Error generating certificates: " + (error as Error).message)
    } finally {
      setIsGenerating(false)
    }
  }

  const generateSingleCertificate = async (name: string): Promise<Blob> => {
    if (!templateImage) {
      throw new Error("Template image not loaded")
    }

    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")

    if (!ctx) {
      throw new Error("Canvas context not available")
    }

    console.log("[v0] Generating certificate for:", name)
    console.log("[v0] Template image dimensions:", templateImage.width, templateImage.height)

    // Set high resolution for better quality
    const scale = 2
    canvas.width = templateImage.width * scale
    canvas.height = templateImage.height * scale
    ctx.scale(scale, scale)

    // Draw template
    ctx.drawImage(templateImage, 0, 0)

    // Draw name
    ctx.font = `${namePosition.fontSize}px ${namePosition.fontFamily}`
    ctx.fillStyle = namePosition.color
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"

    const x = (namePosition.x / 100) * templateImage.width
    const y = (namePosition.y / 100) * templateImage.height

    ctx.fillText(name, x, y)

    console.log("[v0] Certificate generated for:", name)

    // Convert to blob
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob)
          } else {
            reject(new Error("Failed to generate certificate blob"))
          }
        },
        "image/png",
        0.9,
      )
    })
  }

  const createZipFile = async (certificates: Blob[], participants: ParticipantData[]): Promise<Blob> => {
    // Import JSZip dynamically
    const JSZip = (await import("jszip")).default
    const zip = new JSZip()

    // Add each certificate to the zip
    certificates.forEach((certificate, index) => {
      const participant = participants[index]
      const filename = `${participant.name.replace(/[^a-zA-Z0-9]/g, "_")}_certificate.png`
      zip.file(filename, certificate)
    })

    // Generate zip file
    return await zip.generateAsync({ type: "blob" })
  }

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height

    const x = (event.clientX - rect.left) * scaleX
    const y = (event.clientY - rect.top) * scaleY

    setNamePosition((prev) => ({
      ...prev,
      x: (x / canvas.width) * 100,
      y: (y / canvas.height) * 100,
    }))
  }

  return (
    <div className="space-y-6">
      {/* Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            Certificate Configuration
          </CardTitle>
          <CardDescription>Configure the name position and styling for your certificates</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="preview-name">Preview Name</Label>
              <Input
                id="preview-name"
                value={previewName}
                onChange={(e) => setPreviewName(e.target.value)}
                placeholder="Enter a name to preview"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="font-size">Font Size</Label>
              <Input
                id="font-size"
                type="number"
                value={namePosition.fontSize}
                onChange={(e) =>
                  setNamePosition((prev) => ({ ...prev, fontSize: Number.parseInt(e.target.value) || 48 }))
                }
                min="12"
                max="120"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="font-color">Font Color</Label>
              <Input
                id="font-color"
                type="color"
                value={namePosition.color}
                onChange={(e) => setNamePosition((prev) => ({ ...prev, color: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Position</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={Math.round(namePosition.x)}
                  onChange={(e) => setNamePosition((prev) => ({ ...prev, x: Number.parseInt(e.target.value) || 50 }))}
                  min="0"
                  max="100"
                  placeholder="X %"
                />
                <Input
                  type="number"
                  value={Math.round(namePosition.y)}
                  onChange={(e) => setNamePosition((prev) => ({ ...prev, y: Number.parseInt(e.target.value) || 60 }))}
                  min="0"
                  max="100"
                  placeholder="Y %"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            Certificate Preview
          </CardTitle>
          <CardDescription>Click on the certificate to position the name</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className="max-w-full h-auto border rounded-lg cursor-crosshair shadow-lg"
              style={{ maxHeight: "400px" }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Generation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-primary" />
            Generate Certificates
          </CardTitle>
          <CardDescription>Generate certificates for all {participants.length} participants</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isGenerating && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Generating certificates...</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}

          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="text-lg px-3 py-1">
              {participants.length}
            </Badge>
            <span className="text-sm text-muted-foreground">certificates will be generated</span>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack} disabled={isGenerating}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button onClick={generateCertificates} disabled={isGenerating} size="lg">
          {isGenerating ? "Generating..." : "Generate All Certificates"}
          <Download className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  )
}
