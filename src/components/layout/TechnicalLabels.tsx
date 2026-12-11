import { motion, useReducedMotion } from 'framer-motion'
import { HERO_INDICATORS } from '../../data/portfolioData'
import { CINEMATIC_EASE } from '../motion/constants'

interface TechnicalLabelsProps {
  hoverLabelRef?: React.RefObject<HTMLSpanElement | null>
}

export function TechnicalLabels({ hoverLabelRef }: TechnicalLabelsProps) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.aside
      aria-label="Technical identity pillars"
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.75, delay: 0.42, ease: CINEMATIC_EASE }}
      className="pointer-events-none hidden flex-col items-end gap-6 justify-self-end text-right lg:flex lg:w-full lg:self-center"
    >
      <div className="w-full max-w-[290px] border-r border-[#302044] pr-4 xl:pr-5">
        <div className="font-tech mb-4 flex items-center justify-end gap-2.5 text-[10px] tracking-[0.22em] uppercase text-[#9993A8]">
          <span className="tech-dot h-1.5 w-1.5 shrink-0 bg-[#7800FF] transition-colors duration-300 group-data-[dragon-hover=true]/hero:bg-[#D6B5FF]" />
          <span ref={hoverLabelRef}>CORE FOCUS PILLARS</span>
        </div>

        <ul className="space-y-3">
          {HERO_INDICATORS.map((item, idx) => (
            <motion.li
              key={item.label}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.48 + idx * 0.12, ease: CINEMATIC_EASE }}
              className="font-tech grid grid-cols-[1fr_24px] items-center gap-x-4 text-[10px] tracking-[0.18em] uppercase xl:text-[11px]"
            >
              <span className="text-right text-[#F5F2FF]/88 transition-colors duration-300 group-data-[dragon-hover=true]/hero:text-[#D6B5FF]">
                {item.label}
              </span>
              <span className="text-right font-semibold text-[#B66AFF]">{item.code}</span>
            </motion.li>
          ))}
        </ul>
      </div>

      <motion.p
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.65, delay: 0.9, ease: CINEMATIC_EASE }}
        className="font-tech max-w-[270px] pr-4 text-[10px] leading-[1.7] tracking-[0.15em] uppercase text-[#9993A8] xl:pr-5"
      >
        Interactive 3D Sentinel
        <br />
        Move cursor or click to trigger particle physics
      </motion.p>
    </motion.aside>
  )
}
