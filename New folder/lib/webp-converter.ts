export interface ImageFile {
  id: string
  file: File
  name: string
  originalSize: number
  preview: string
  status: 'pending' | 'converting' | 'completed' | 'error'
  convertedBlob?: Blob
  convertedSize?: number
  convertedUrl?: string
  error?: string
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function calculateSavings(original: number, converted: number): number {
  if (original === 0) return 0
  return Math.round(((original - converted) / original) * 100)
}

export async function convertToWebP(
  file: File,
  quality: number
): Promise<{ blob: Blob; url: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Could not get canvas context'))
        return
      }
      
      ctx.drawImage(img, 0, 0)
      
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Failed to convert image'))
            return
          }
          const url = URL.createObjectURL(blob)
          resolve({ blob, url })
        },
        'image/webp',
        quality
      )
    }
    
    img.onerror = () => {
      reject(new Error('Failed to load image'))
    }
    
    img.src = URL.createObjectURL(file)
  })
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15)
}
