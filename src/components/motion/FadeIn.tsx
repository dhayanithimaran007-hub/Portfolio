import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'
import { CINEMATIC_EASE } from './constants'

type MotionTag = 'div' | 'section' | 'article' | 'header' | 'p' | 'h1' | 'h2' | 'aside'

interface FadeInProps {
  children: ReactNode
  delay?: number
  duration?: number
  x?: number
  y?: number
  as?: MotionTag
  className?: string
  immediate?: boolean
}

const MOTION_ELEMENTS = {
  div: motion.create('div'),
  section: motion.create('section'),
  article: motion.create('article'),
  header: motion.create('header'),
  p: motion.create('p'),
  h1: motion.create('h1'),
  h2: motion.create('h2'),
  aside: motion.create('aside'),
} as const

export function FadeIn({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  as = 'div',
  className,
  immediate = false,
}: FadeInProps) {
  const prefersReduced = useReducedMotion()
  const Component = MOTION_ELEMENTS[as] as React.ComponentType<HTMLMotionProps<'div'>>

  const initialState = prefersReduced ? { opacity: 0 } : { opacity: 0, x, y }
  const targetState = prefersReduced ? { opacity: 1 } : { opacity: 1, x: 0, y: 0 }

  if (immediate) {
    return (
      <Component
        initial={initialState}
        animate={targetState}
        transition={{ duration: prefersReduced ? 0.2 : duration, delay: prefersReduced ? 0 : delay, ease: CINEMATIC_EASE }}
        className={className}
      >
        {children}
      </Component>
    )
  }

  return (
    <Component
      initial={initialState}
      whileInView={targetState}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{ duration: prefersReduced ? 0.2 : duration, delay: prefersReduced ? 0 : delay, ease: CINEMATIC_EASE }}
      className={className}
    >
      {children}
    </Component>
  )
}
