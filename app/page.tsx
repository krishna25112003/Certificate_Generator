import { CertificateGenerator } from "@/components/certificate-generator"

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4 text-balance">Certificate Generator</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            Upload your Excel file with participant names and certificate template to automatically generate
            personalized certificates for all participants.
          </p>
        </div>
        <CertificateGenerator />
      </div>
    </main>
  )
}
