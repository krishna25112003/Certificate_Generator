"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, Users, ArrowLeft, ArrowRight } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import * as XLSX from "xlsx"

interface ParticipantData {
  name: string
  [key: string]: string
}

interface ExcelParserProps {
  file: File
  participants: ParticipantData[]
  onParticipantsChange: (participants: ParticipantData[]) => void
  onNext: () => void
  onBack: () => void
}

export function ExcelParser({ file, participants, onParticipantsChange, onNext, onBack }: ExcelParserProps) {
  const [rawData, setRawData] = useState<any[][]>([])
  const [headers, setHeaders] = useState<string[]>([])
  const [nameColumn, setNameColumn] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    parseExcelFile()
  }, [file])

  useEffect(() => {
    if (nameColumn && rawData.length > 1) {
      generateParticipants()
    }
  }, [nameColumn, rawData])

  const parseExcelFile = async () => {
    try {
      setLoading(true)
      setError(null)

      const arrayBuffer = await file.arrayBuffer()
      const workbook = XLSX.read(arrayBuffer, { type: "array" })

      // Get the first worksheet
      const firstSheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[firstSheetName]

      // Convert to array of arrays
      const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][]

      if (data.length === 0) {
        throw new Error("The Excel file appears to be empty")
      }

      setRawData(data)

      // Extract headers from first row
      const headerRow = data[0] || []
      const cleanHeaders = headerRow.map((header: any, index: number) =>
        header ? String(header).trim() : `Column ${index + 1}`,
      )
      setHeaders(cleanHeaders)

      // Auto-detect name column
      const nameColumnIndex = cleanHeaders.findIndex(
        (header) => /name/i.test(header) || /participant/i.test(header) || /student/i.test(header),
      )

      if (nameColumnIndex !== -1) {
        setNameColumn(cleanHeaders[nameColumnIndex])
      }
    } catch (err) {
      console.error("Error parsing Excel file:", err)
      setError(err instanceof Error ? err.message : "Failed to parse Excel file")
    } finally {
      setLoading(false)
    }
  }

  const generateParticipants = () => {
    if (!nameColumn || rawData.length <= 1) return

    const nameColumnIndex = headers.indexOf(nameColumn)
    if (nameColumnIndex === -1) return

    const participantData: ParticipantData[] = []

    // Skip header row and process data rows
    for (let i = 1; i < rawData.length; i++) {
      const row = rawData[i]
      if (!row || !row[nameColumnIndex]) continue

      const name = String(row[nameColumnIndex]).trim()
      if (!name) continue

      const participant: ParticipantData = { name }

      // Add other columns as additional data
      headers.forEach((header, index) => {
        if (index !== nameColumnIndex && row[index]) {
          participant[header] = String(row[index]).trim()
        }
      })

      participantData.push(participant)
    }

    onParticipantsChange(participantData)
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Parsing Excel file...</p>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-8">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <div className="flex justify-between mt-6">
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Configure Data Mapping
          </CardTitle>
          <CardDescription>Select which column contains the participant names and preview the data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name-column">Name Column</Label>
              <Select value={nameColumn} onValueChange={setNameColumn}>
                <SelectTrigger>
                  <SelectValue placeholder="Select the column with names" />
                </SelectTrigger>
                <SelectContent>
                  {headers.map((header) => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Participants Found</Label>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-lg px-3 py-1">
                  {participants.length}
                </Badge>
                <span className="text-sm text-muted-foreground">participants</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Preview */}
      {participants.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Data Preview</CardTitle>
            <CardDescription>Preview of the first 10 participants from your Excel file</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Name</TableHead>
                    {Object.keys(participants[0])
                      .filter((key) => key !== "name")
                      .slice(0, 3)
                      .map((key) => (
                        <TableHead key={key}>{key}</TableHead>
                      ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {participants.slice(0, 10).map((participant, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell className="font-medium">{participant.name}</TableCell>
                      {Object.entries(participant)
                        .filter(([key]) => key !== "name")
                        .slice(0, 3)
                        .map(([key, value]) => (
                          <TableCell key={key} className="text-muted-foreground">
                            {value}
                          </TableCell>
                        ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {participants.length > 10 && (
              <p className="text-sm text-muted-foreground mt-2">Showing 10 of {participants.length} participants</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button onClick={onNext} disabled={participants.length === 0} size="lg">
          Generate Certificates
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  )
}
