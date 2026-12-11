import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useMemo, useRef } from 'react'

interface AnimatedCharProps {
  char: string
  progress: MotionValue<number>
  start: number
  end: number
}

function AnimatedChar({ char, progress, start, end }: AnimatedCharProps) {
  const opacity = useTransform(progress, [start, end], [0.2, 1])

  return (
    <span className="relative inline-block">
      <span className="invisible">{char}</span>
      <motion.span style={{ opacity }} className="absolute top-0 left-0">
        {char}
      </motion.span>
    </span>
  )
}

interface AnimatedTextProps {
  text: string
  className?: string
}

/**
 * Character-by-character scroll-driven opacity reveal paragraph.
 * Groups tokens into words with whitespace preservation so line-wrapping stays natural,
 * while animating each individual character cleanly via Framer Motion MotionValues.
 */
export function AnimatedText({ text, className = '' }: AnimatedTextProps) {
  const containerRef = useRef<HTMLParagraphElement>(null)
  const prefersReduced = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.2'],
  })

  const wordTokens = useMemo(() => {
    const tokens = text.split(/(\s+)/)
    let cursor = 0
    const total = Math.max(1, text.length)
    return tokens.map((token, tokenIdx) => {
      const chars = Array.from(token).map((ch) => {
        const start = cursor / total
        const end = (cursor + 1) / total
        cursor += 1
        return { ch, start, end, key: `${tokenIdx}-${cursor}` }
      })
      return { token, isSpace: /^\s+$/.test(token), chars, key: `${tokenIdx}` }
    })
  }, [text])

  if (prefersReduced) {
    return (
      <p ref={containerRef} className={className}>
        {text}
      </p>
    )
  }

  return (
    <p ref={containerRef} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {wordTokens.map((group) =>
          group.isSpace ? (
            <span key={group.key}> </span>
          ) : (
            <span key={group.key} className="inline-block whitespace-nowrap">
              {group.chars.map((item) => (
                <AnimatedChar
                  key={item.key}
                  char={item.ch}
                  progress={scrollYProgress}
                  start={item.start}
                  end={item.end}
                />
              ))}
            </span>
          )
        )}
      </span>
    </p>
  )
}
