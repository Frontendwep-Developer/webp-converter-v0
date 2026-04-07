'use client'

import { useState, useCallback, useEffect } from 'react'
import { Download, Trash2, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dropzone } from '@/components/dropzone'
import { ImageCard } from '@/components/image-card'
import { QualitySlider } from '@/components/quality-slider'
import { ImageFile, convertToWebP, generateId, formatFileSize, calculateSavings } from '@/lib/webp-converter'
import JSZip from 'jszip'

export function WebPConverter() {
  const [images, setImages] = useState<ImageFile[]>([])
  const [quality, setQuality] = useState(0.8)
  const [isConverting, setIsConverting] = useState(false)

  const handleFilesSelected = useCallback((files: File[]) => {
    const newImages: ImageFile[] = files.map(file => ({
      id: generateId(),
      file,
      name: file.name,
      originalSize: file.size,
      preview: URL.createObjectURL(file),
      status: 'pending',
    }))

    setImages(prev => [...prev, ...newImages])
  }, [])

  const processImages = useCallback(async () => {
    const pendingImages = images.filter(img => img.status === 'pending')
    if (pendingImages.length === 0) return

    setIsConverting(true)

    for (const image of pendingImages) {
      setImages(prev =>
        prev.map(img =>
          img.id === image.id ? { ...img, status: 'converting' } : img
        )
      )

      try {
        const { blob, url } = await convertToWebP(image.file, quality)
        
        setImages(prev =>
          prev.map(img =>
            img.id === image.id
              ? {
                  ...img,
                  status: 'completed',
                  convertedBlob: blob,
                  convertedSize: blob.size,
                  convertedUrl: url,
                }
              : img
          )
        )
      } catch (error) {
        setImages(prev =>
          prev.map(img =>
            img.id === image.id
              ? {
                  ...img,
                  status: 'error',
                  error: error instanceof Error ? error.message : 'Conversion failed',
                }
              : img
          )
        )
      }
    }

    setIsConverting(false)
  }, [images, quality])

  // Auto-convert when new images are added
  useEffect(() => {
    const hasPending = images.some(img => img.status === 'pending')
    if (hasPending && !isConverting) {
      processImages()
    }
  }, [images, isConverting, processImages])

  const handleRemove = useCallback((id: string) => {
    setImages(prev => {
      const image = prev.find(img => img.id === id)
      if (image) {
        URL.revokeObjectURL(image.preview)
        if (image.convertedUrl) {
          URL.revokeObjectURL(image.convertedUrl)
        }
      }
      return prev.filter(img => img.id !== id)
    })
  }, [])

  const handleClearAll = useCallback(() => {
    images.forEach(image => {
      URL.revokeObjectURL(image.preview)
      if (image.convertedUrl) {
        URL.revokeObjectURL(image.convertedUrl)
      }
    })
    setImages([])
  }, [images])

  const handleDownload = useCallback((image: ImageFile) => {
    if (!image.convertedBlob) return

    const link = document.createElement('a')
    link.href = URL.createObjectURL(image.convertedBlob)
    link.download = image.name.replace(/\.(png|jpe?g)$/i, '.webp')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [])

  const handleDownloadAll = useCallback(async () => {
    const completedImages = images.filter(
      img => img.status === 'completed' && img.convertedBlob
    )
    if (completedImages.length === 0) return

    if (completedImages.length === 1) {
      handleDownload(completedImages[0])
      return
    }

    const zip = new JSZip()
    completedImages.forEach(image => {
      if (image.convertedBlob) {
        const fileName = image.name.replace(/\.(png|jpe?g)$/i, '.webp')
        zip.file(fileName, image.convertedBlob)
      }
    })

    const blob = await zip.generateAsync({ type: 'blob' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'quickwebp-images.zip'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [images, handleDownload])

  const completedImages = images.filter(img => img.status === 'completed')
  const totalOriginalSize = completedImages.reduce((acc, img) => acc + img.originalSize, 0)
  const totalConvertedSize = completedImages.reduce((acc, img) => acc + (img.convertedSize || 0), 0)
  const totalSavings = calculateSavings(totalOriginalSize, totalConvertedSize)

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold text-foreground text-balance">
          QuickWebP
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto text-pretty">
          Instant, browser-based, secure image conversion. Transform your PNG, JPG, and JPEG images to WebP format.
        </p>
      </div>

      {/* Quality Control & Dropzone */}
      <Card className="p-6 space-y-6">
        <QualitySlider value={quality} onChange={setQuality} />
        <Dropzone onFilesSelected={handleFilesSelected} disabled={isConverting} />
      </Card>

      {/* Results Section */}
      {images.length > 0 && (
        <div className="space-y-4">
          {/* Stats Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-card rounded-lg border border-border">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="text-muted-foreground">
                {images.length} {images.length === 1 ? 'image' : 'images'}
              </span>
              {completedImages.length > 0 && (
                <>
                  <span className="h-4 w-px bg-border" />
                  <span className="text-muted-foreground">
                    {formatFileSize(totalOriginalSize)} → {formatFileSize(totalConvertedSize)}
                  </span>
                  {totalSavings > 0 && (
                    <span className="font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full text-xs">
                      {totalSavings}% saved
                    </span>
                  )}
                </>
              )}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={handleClearAll}
                className="flex-1 sm:flex-initial"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All
              </Button>
              {completedImages.length > 0 && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleDownloadAll}
                  className="flex-1 sm:flex-initial"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download {completedImages.length > 1 ? 'All' : ''}
                </Button>
              )}
            </div>
          </div>

          {/* Image Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {images.map(image => (
              <ImageCard
                key={image.id}
                image={image}
                onRemove={handleRemove}
                onDownload={handleDownload}
              />
            ))}
          </div>
        </div>
      )}

      {/* Privacy Badge */}
      <div className="flex items-center justify-center gap-3 p-4 bg-muted/50 rounded-lg border border-border">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <Shield className="w-5 h-5 text-primary" />
        </div>
        <div className="text-sm">
          <p className="font-medium text-foreground">Privacy-First</p>
          <p className="text-muted-foreground">
            Images are processed in your browser and never uploaded to any server.
          </p>
        </div>
      </div>
    </div>
  )
}
