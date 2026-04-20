'use client'

import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Cloud } from 'lucide-react'
import { WEATHER_OPTIONS } from '@/lib/constants'

interface EnvironmentSectionProps {
  weather: string
  setWeather: (value: string) => void
  temperature: string
  setTemperature: (value: string) => void
  humidity: string
  setHumidity: (value: string) => void
}

export function EnvironmentSection({
  weather,
  setWeather,
  temperature,
  setTemperature,
  humidity,
  setHumidity,
}: EnvironmentSectionProps) {
  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-1.5">
        <Cloud className="w-4 h-4 text-gray-500" />
        天気・気温・湿度
      </Label>
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {WEATHER_OPTIONS.map((w) => (
            <Badge
              key={w}
              variant={weather === w ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setWeather(weather === w ? '' : w)}
            >
              {w}
            </Badge>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="temperature" className="text-xs text-muted-foreground">
              気温（℃）
            </Label>
            <Input
              id="temperature"
              type="number"
              min={-30}
              max={50}
              step={0.5}
              value={temperature}
              onChange={(e) => setTemperature(e.target.value)}
              placeholder="例: 25"
            />
          </div>
          <div>
            <Label htmlFor="humidity" className="text-xs text-muted-foreground">
              湿度（%）
            </Label>
            <Input
              id="humidity"
              type="number"
              min={0}
              max={100}
              value={humidity}
              onChange={(e) => setHumidity(e.target.value)}
              placeholder="例: 60"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
