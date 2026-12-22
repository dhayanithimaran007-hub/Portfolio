import { useState, type CSSProperties } from 'react'
import { ImageOff } from 'lucide-react'
import { reportAppError } from '../../utils/reliability'

interface ResilientImageProps {
  src: string
  srcSet?: string
  sizes?: string
  width?: number
  height?: number
  alt: string
  loading?: 'eager' | 'lazy'
  decoding?: 'async' | 'sync' | 'auto'
  className?: string
  style?: CSSProperties
  fallbackSrc?: string
  fallbackLabel?: string
}

type RecoveryStage = 'primary' | 'fallback' | 'retry' | 'failed'

function buildRetrySrc(url: string): string {
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}img_retry=1`
}

/**
 * Image component with automatic single fallback/cache-bypass recovery so transient
 * wake-from-sleep network errors do not leave permanently broken icons in galleries or About.
 */
export function ResilientImage({
  src,
  srcSet,
  sizes,
  width,
  height,
  alt,
  loading = 'lazy',
  decoding = 'async',
  className = '',
  style,
  fallbackSrc,
  fallbackLabel,
}: ResilientImageProps) {
  const [recovery, setRecovery] = useState<{ key: string; stage: RecoveryStage }>({
    key: src,
    stage: 'primary',
  })

  const stage: RecoveryStage = recovery.key === src ? recovery.stage : 'primary'

  const handleError = () => {
    reportAppError('image-load', `Failed loading image (${stage}): ${src}`, {
      stage,
      fallbackSrc: fallbackSrc ?? null,
    })

    if (stage === 'primary' && fallbackSrc && fallbackSrc !== src) {
      setRecovery({ key: src, stage: 'fallback' })
      return
    }
    if (stage === 'primary' || stage === 'fallback') {
      setRecovery({ key: src, stage: 'retry' })
      return
    }
    setRecovery({ key: src, stage: 'failed' })
  }

  if (stage === 'failed') {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#0B0B12] px-4 py-6 text-center"
      >
        <ImageOff className="h-5 w-5 text-[#B66AFF]" aria-hidden="true" />
        <span className="font-tech text-xs font-medium tracking-[0.12em] uppercase text-[#D6B5FF]">
          {fallbackLabel ?? 'Preview temporarily unavailable'}
        </span>
      </div>
    )
  }

  const activeSrc =
    stage === 'fallback' && fallbackSrc
      ? fallbackSrc
      : stage === 'retry'
        ? buildRetrySrc(src)
        : src

  return (
    <img
      src={activeSrc}
      srcSet={stage === 'primary' ? srcSet : undefined}
      sizes={stage === 'primary' ? sizes : undefined}
      width={width}
      height={height}
      alt={alt}
      loading={loading}
      decoding={decoding}
      style={style}
      onError={handleError}
      className={className}
    />
  )
}
