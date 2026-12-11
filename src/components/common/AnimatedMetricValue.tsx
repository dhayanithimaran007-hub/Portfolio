import { useInView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

interface AnimatedMetricValueProps {
  numericValue?: number
  decimals?: number
  suffix?: string
  fallback: string
}

/**
 * Counts up a numeric metric smoothly when scrolled into view, respecting reduced-motion settings.
 */
export function AnimatedMetricValue({
  numericValue,
  decimals = 0,
  suffix = '',
  fallback,
}: AnimatedMetricValueProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.35 })
  const [animatedValue, setAnimatedValue] = useState<string | null>(null)

  useEffect(() => {
    if (numericValue === undefined || !inView) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let rafId = 0
    const duration = 1100
    const start = performance.now()

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const val = numericValue * eased
      setAnimatedValue(t < 1 ? `${val.toFixed(decimals)}${suffix}` : fallback)
      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [inView, numericValue, decimals, suffix, fallback])

  return <span ref={ref}>{animatedValue ?? fallback}</span>
}
