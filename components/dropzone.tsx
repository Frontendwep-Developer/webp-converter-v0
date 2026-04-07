'use client'

import { useCallback, useState } from 'react'
import { Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface DropzoneProps {
  onFilesSelected: (files: File[]) => void
  disabled?: boolean
}

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg']

export function Dropzone({ onFilesSelected, disabled }: DropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled) {
      setIsDragOver(true)
    }
  }, [disabled])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)

    if (disabled) return

    const files = Array.from(e.dataTransfer.files).filter(file =>
      ACCEPTED_TYPES.includes(file.type)
    )

    if (files.length > 0) {
      onFilesSelected(files)
    }
  }, [onFilesSelected, disabled])

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      const filteredFiles = Array.from(files).filter(file =>
        ACCEPTED_TYPES.includes(file.type)
      )
      if (filteredFiles.length > 0) {
        onFilesSelected(filteredFiles)
      }
    }
    e.target.value = ''
  }, [onFilesSelected])

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'relative border-2 border-dashed rounded-xl p-8 md:p-12 transition-all duration-200 ease-in-out',
        'flex flex-col items-center justify-center gap-4 min-h-[280px]',
        isDragOver
          ? 'border-primary bg-primary/5 scale-[1.02]'
          : 'border-border hover:border-primary/50 hover:bg-muted/50',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      <div
        className={cn(
          'w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200',
          isDragOver ? 'bg-primary text-primary-foreground scale-110' : 'bg-muted text-muted-foreground'
        )}
      >
        <Upload className="w-8 h-8" />
      </div>

      <div className="text-center space-y-2">
        <p className="text-lg font-medium text-foreground">
          {isDragOver ? 'Drop your images here' : 'Drag and drop your images here'}
        </p>
        <p className="text-sm text-muted-foreground">
          Supports PNG, JPG, and JPEG files
        </p>
      </div>

      <div className="flex items-center gap-3 text-muted-foreground">
        <span className="h-px w-12 bg-border" />
        <span className="text-sm">or</span>
        <span className="h-px w-12 bg-border" />
      </div>

      <Button
        variant="default"
        disabled={disabled}
        className="relative cursor-pointer"
        asChild
      >
        <label>
          Browse Files
          <input
            type="file"
            multiple
            accept=".png,.jpg,.jpeg,image/png,image/jpeg"
            onChange={handleFileInput}
            className="sr-only"
            disabled={disabled}
          />
        </label>
      </Button>
    </div>
  )
}
