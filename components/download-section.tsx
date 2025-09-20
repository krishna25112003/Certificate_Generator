"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Download, RefreshCw, FileArchive, Users } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface DownloadSectionProps {
  downloadUrl: string
  participantCount: number
  onReset: () => void
}

export function DownloadSection({ downloadUrl, participantCount, onReset }: DownloadSectionProps) {
  const [isDownloading, setIsDownloading] = useState(false)

  const handleDownload = async () => {
    try {
      setIsDownloading(true)

      // Create a temporary link element to trigger download
      const link = document.createElement("a")
      link.href = downloadUrl
      link.download = `certificates_${new Date().toISOString().split("T")[0]}.zip`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error("Error downloading file:", error)
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Success Message */}
      <Alert className="border-secondary bg-secondary/5">
        <CheckCircle className="h-4 w-4 text-secondary" />
        <AlertDescription className="text-secondary-foreground">
          <strong>Success!</strong> All certificates have been generated and packaged into a ZIP file.
        </AlertDescription>
      </Alert>

      {/* Download Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileArchive className="w-5 h-5 text-primary" />
            Download Certificates
          </CardTitle>
          <CardDescription>Your certificates are ready for download as a ZIP file</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Statistics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Users className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-muted-foreground">Certificates</span>
              </div>
              <Badge variant="secondary" className="text-2xl px-4 py-2">
                {participantCount}
              </Badge>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <FileArchive className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-muted-foreground">Format</span>
              </div>
              <Badge variant="outline" className="text-lg px-3 py-1">
                ZIP
              </Badge>
            </div>
          </div>

          {/* Download Button */}
          <div className="text-center">
            <Button onClick={handleDownload} disabled={isDownloading} size="lg" className="min-w-48">
              {isDownloading ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full mr-2" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5 mr-2" />
                  Download ZIP File
                </>
              )}
            </Button>
          </div>

          {/* File Info */}
          <div className="text-center text-sm text-muted-foreground space-y-1">
            <p>The ZIP file contains {participantCount} certificate images in PNG format.</p>
            <p>Each certificate is named after the participant for easy identification.</p>
          </div>
        </CardContent>
      </Card>

      {/* Additional Actions */}
      <Card>
        <CardHeader>
          <CardTitle>What's Next?</CardTitle>
          <CardDescription>You can generate more certificates or start a new batch</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Generate More Certificates</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Upload a new Excel file or certificate template to create additional certificates.
              </p>
              <Button variant="outline" onClick={onReset} className="w-full bg-transparent">
                <RefreshCw className="w-4 h-4 mr-2" />
                Start New Batch
              </Button>
            </div>
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Tips for Best Results</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Use high-resolution certificate templates</li>
                <li>• Ensure names are clearly visible</li>
                <li>• Test with a small batch first</li>
                <li>• Keep Excel files organized</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
