'use client'

import { Slider } from '@/components/ui/slider'
import { Label } from '@/components/ui/label'

interface QualitySliderProps {
  value: number
  onChange: (value: number) => void
}

export function QualitySlider({ value, onChange }: QualitySliderProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">Quality</Label>
        <span className="text-sm font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
          {Math.round(value * 100)}%
        </span>
      </div>
      <Slider
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        min={0.1}
        max={1}
        step={0.05}
        className="w-full"
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Smaller file</span>
        <span>Better quality</span>
      </div>
    </div>
  )
}
