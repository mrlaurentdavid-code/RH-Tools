'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function GeneratePage() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [dragActive, setDragActive] = useState(false)

  function handleDrag(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const uploadedFile = e.dataTransfer.files[0]
      if (uploadedFile.name.endsWith('.xlsx') || uploadedFile.name.endsWith('.xls')) {
        setFile(uploadedFile)
        setError('')
      } else {
        setError('Veuillez uploader un fichier Excel (.xlsx ou .xls)')
      }
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      const uploadedFile = e.target.files[0]
      if (uploadedFile.name.endsWith('.xlsx') || uploadedFile.name.endsWith('.xls')) {
        setFile(uploadedFile)
        setError('')
      } else {
        setError('Veuillez uploader un fichier Excel (.xlsx ou .xls)')
      }
    }
  }

  async function handleUpload() {
    if (!file) return

    setUploading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/reports/generate', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la génération')
      }

      // Rediriger vers la page de review
      router.push(`/dashboard/generate/review/${data.report.id}`)
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l\'upload')
      setUploading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Générer les déclarations</h1>
        <p className="text-gray-600 mt-1">
          Uploadez l'export Excel Planity pour générer automatiquement les déclarations de salaires
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload de l'export Planity</CardTitle>
          <CardDescription>
            Fichier au format .xlsx ou .xls
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
              dragActive
                ? 'border-primary bg-primary/5'
                : 'border-gray-300 hover:border-primary/50'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {file ? (
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-2">
                  <svg
                    className="w-12 h-12 text-success"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{file.name}</p>
                  <p className="text-sm text-gray-500">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setFile(null)}
                  disabled={uploading}
                >
                  Changer de fichier
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-center">
                  <svg
                    className="w-16 h-16 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-lg font-medium text-gray-900">
                    Glissez-déposez votre fichier Excel ici
                  </p>
                  <p className="text-sm text-gray-500">ou cliquez pour sélectionner</p>
                </div>
                <label htmlFor="file-upload">
                  <Button asChild variant="outline">
                    <span>
                      <input
                        id="file-upload"
                        type="file"
                        className="sr-only"
                        accept=".xlsx,.xls"
                        onChange={handleFileChange}
                      />
                      Sélectionner un fichier
                    </span>
                  </Button>
                </label>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-4 p-3 text-sm text-danger bg-danger/10 rounded-lg">
              {error}
            </div>
          )}

          {file && (
            <div className="mt-6">
              <Button
                onClick={handleUpload}
                disabled={uploading}
                className="w-full"
              >
                {uploading ? 'Traitement en cours...' : 'Générer les déclarations'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Format attendu</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <p className="font-medium text-gray-900">Feuilles Excel requises :</p>
            <ul className="list-disc list-inside text-gray-600 mt-2 space-y-1">
              <li>Stats collaborateurs (CA prestations, CA produits, CA total)</li>
              <li>Montant pourboires par collab</li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-gray-900">Nom de fichier :</p>
            <p className="text-gray-600 mt-1">
              export-DD-MM-YYYY-DD-MM-YYYY_xxx.xlsx
            </p>
            <p className="text-xs text-gray-500">
              La période sera automatiquement détectée depuis le nom du fichier
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
