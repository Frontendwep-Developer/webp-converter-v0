'use client'

import { Download, X, Loader2, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { ImageFile, formatFileSize, calculateSavings } from '@/lib/webp-converter'

interface ImageCardProps {
  image: ImageFile
  onRemove: (id: string) => void
  onDownload: (image: ImageFile) => void
}

export function ImageCard({ image, onRemove, onDownload }: ImageCardProps) {
  const savings = image.convertedSize
    ? calculateSavings(image.originalSize, image.convertedSize)
    : 0

  const getStatusIcon = () => {
    switch (image.status) {
      case 'converting':
        return <Loader2 className="w-4 h-4 animate-spin text-primary" />
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-primary" />
      case 'error':
        return <AlertCircle className="w-4 h-4 text-destructive" />
      default:
        return null
    }
  }

  const getStatusText = () => {
    switch (image.status) {
      case 'pending':
        return 'Waiting...'
      case 'converting':
        return 'Converting...'
      case 'completed':
        return 'Completed'
      case 'error':
        return image.error || 'Error'
      default:
        return ''
    }
  }

  return (
    <Card className="overflow-hidden group">
      <div className="relative aspect-video bg-muted overflow-hidden">
        <img
          src={image.status === 'completed' && image.convertedUrl ? image.convertedUrl : image.preview}
          alt={image.name}
          className="w-full h-full object-contain"
        />
        
        {/* Status overlay */}
        {image.status === 'converting' && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <span className="text-sm font-medium">Converting...</span>
            </div>
          </div>
        )}

        {/* Remove button */}
        <Button
          variant="secondary"
          size="icon"
          className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => onRemove(image.id)}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="p-4 space-y-3">
        {/* File name and status */}
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium truncate flex-1" title={image.name}>
            {image.name.replace(/\.(png|jpe?g)$/i, '.webp')}
          </p>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
            {getStatusIcon()}
            <span>{getStatusText()}</span>
          </div>
        </div>

        {/* Size comparison */}
        {image.status === 'completed' && image.convertedSize !== undefined && (
          <>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">{formatFileSize(image.originalSize)}</span>
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium text-foreground">{formatFileSize(image.convertedSize)}</span>
              <span
                className={cn(
                  'ml-auto text-xs font-semibold px-2 py-0.5 rounded-full',
                  savings > 0
                    ? 'bg-primary/10 text-primary'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {savings > 0 ? `-${savings}%` : `+${Math.abs(savings)}%`}
              </span>
            </div>

            <Progress value={100 - savings} className="h-1.5" />

            <Button
              variant="default"
              size="sm"
              className="w-full"
              onClick={() => onDownload(image)}
            >
              <Download className="w-4 h-4 mr-2" />
              Download WebP
            </Button>
          </>
        )}

        {/* Error state */}
        {image.status === 'error' && (
          <p className="text-xs text-destructive">{image.error}</p>
        )}

        {/* Pending/Converting progress */}
        {(image.status === 'pending' || image.status === 'converting') && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{formatFileSize(image.originalSize)}</span>
          </div>
        )}
      </div>
    </Card>
  )
}
