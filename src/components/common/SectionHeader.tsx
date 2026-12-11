import { motion, useReducedMotion } from 'framer-motion'
import { CINEMATIC_EASE } from '../motion/constants'

interface SectionHeaderProps {
  indexCode: string
  heading: string
  subtitle?: string
}

export function SectionHeader({ indexCode, heading, subtitle }: SectionHeaderProps) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, ease: CINEMATIC_EASE }}
      className="mb-8 space-y-3 lg:mb-10"
    >
      <div className="flex items-center gap-3">
        <span className="h-px w-8 bg-[#7800FF]" aria-hidden="true" />
        <span className="font-tech text-[10px] tracking-[0.26em] uppercase text-[#B66AFF]">
          {indexCode}
        </span>
      </div>
      <h2 className="font-display max-w-3xl text-3xl font-bold tracking-tight text-[#F5F2FF] sm:text-4xl lg:text-5xl">
        {heading}
      </h2>
      {subtitle ? (
        <p className="max-w-2xl text-sm leading-relaxed text-[#9993A8] sm:text-base">
          {subtitle}
        </p>
      ) : null}
    </motion.div>
  )
}
