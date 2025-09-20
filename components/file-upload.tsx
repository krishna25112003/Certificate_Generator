"use client"

import { useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, FileSpreadsheet, FileImage, X } from "lucide-react"

interface FileUploadProps {
  excelFile: File | null
  templateFile: File | null
  onExcelFileChange: (file: File | null) => void
  onTemplateFileChange: (file: File | null) => void
  onNext: () => void
}

export function FileUpload({
  excelFile,
  templateFile,
  onExcelFileChange,
  onTemplateFileChange,
  onNext,
}: FileUploadProps) {
  const onExcelDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onExcelFileChange(acceptedFiles[0])
      }
    },
    [onExcelFileChange],
  )

  const onTemplateDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onTemplateFileChange(acceptedFiles[0])
      }
    },
    [onTemplateFileChange],
  )

  const {
    getRootProps: getExcelRootProps,
    getInputProps: getExcelInputProps,
    isDragActive: isExcelDragActive,
  } = useDropzone({
    onDrop: onExcelDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
      "text/csv": [".csv"],
    },
    multiple: false,
  })

  const {
    getRootProps: getTemplateRootProps,
    getInputProps: getTemplateInputProps,
    isDragActive: isTemplateDragActive,
  } = useDropzone({
    onDrop: onTemplateDrop,
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
    },
    multiple: false,
  })

  const canProceed = excelFile && templateFile

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Excel File Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-primary" />
            Participant Data
          </CardTitle>
          <CardDescription>Upload an Excel file (.xlsx, .xls) or CSV file containing participant names</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            {...getExcelRootProps()}
            className={`
              border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
              ${isExcelDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}
              ${excelFile ? "border-secondary bg-secondary/5" : ""}
            `}
          >
            <input {...getExcelInputProps()} />
            {excelFile ? (
              <div className="space-y-2">
                <FileSpreadsheet className="w-12 h-12 text-secondary mx-auto" />
                <p className="font-medium text-secondary">{excelFile.name}</p>
                <p className="text-sm text-muted-foreground">{(excelFile.size / 1024).toFixed(1)} KB</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    onExcelFileChange(null)
                  }}
                >
                  <X className="w-4 h-4 mr-2" />
                  Remove
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="w-12 h-12 text-muted-foreground mx-auto" />
                <p className="font-medium">
                  {isExcelDragActive ? "Drop your Excel file here" : "Click or drag Excel file here"}
                </p>
                <p className="text-sm text-muted-foreground">Supports .xlsx, .xls, and .csv files</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Template File Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileImage className="w-5 h-5 text-primary" />
            Certificate Template
          </CardTitle>
          <CardDescription>Upload a certificate template (PNG or JPG) without participant names</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            {...getTemplateRootProps()}
            className={`
              border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
              ${isTemplateDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}
              ${templateFile ? "border-secondary bg-secondary/5" : ""}
            `}
          >
            <input {...getTemplateInputProps()} />
            {templateFile ? (
              <div className="space-y-2">
                <FileImage className="w-12 h-12 text-secondary mx-auto" />
                <p className="font-medium text-secondary">{templateFile.name}</p>
                <p className="text-sm text-muted-foreground">{(templateFile.size / 1024).toFixed(1)} KB</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    onTemplateFileChange(null)
                  }}
                >
                  <X className="w-4 h-4 mr-2" />
                  Remove
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="w-12 h-12 text-muted-foreground mx-auto" />
                <p className="font-medium">
                  {isTemplateDragActive ? "Drop your template here" : "Click or drag template here"}
                </p>
                <p className="text-sm text-muted-foreground">Supports PNG and JPG files</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Next Button */}
      <div className="md:col-span-2 flex justify-end">
        <Button onClick={onNext} disabled={!canProceed} size="lg" className="min-w-32">
          Next Step
        </Button>
      </div>
    </div>
  )
}
