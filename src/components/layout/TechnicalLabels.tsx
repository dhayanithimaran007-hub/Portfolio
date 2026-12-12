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
      className="pointer-events-none hidden flex-col items-end gap-5 justify-self-end text-right lg:flex lg:w-full lg:self-center"
    >
      <div className="w-full max-w-[330px] border-r border-[#7800FF]/45 pr-4 xl:pr-5">
        <div className="font-tech mb-4 flex items-center justify-end gap-2.5 text-xs font-semibold tracking-[0.13em] uppercase text-[#D6B5FF]">
          <span className="tech-dot h-2 w-2 shrink-0 bg-[#7800FF] transition-colors duration-300 group-data-[dragon-hover=true]/hero:bg-[#D6B5FF]" />
          <span ref={hoverLabelRef}>CORE FOCUS PILLARS</span>
        </div>

        <ul
          className="pointer-events-auto space-y-2"
          data-ui-interactive="true"
        >
          {HERO_INDICATORS.map((item, idx) => (
            <motion.li
              key={item.label}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.48 + idx * 0.1, ease: CINEMATIC_EASE }}
              className="group relative flex cursor-default items-center justify-end gap-3.5 border-b border-[#302044]/65 py-2.5 transition-all duration-200 hover:border-[#B66AFF]"
            >
              {/* Subtle glowing AI interface indicator rail on hover */}
              <span
                className="h-px w-0 bg-gradient-to-r from-transparent to-[#B66AFF] transition-all duration-300 group-hover:w-5"
                aria-hidden="true"
              />
              <span className="font-tech text-right text-xs font-medium tracking-[0.09em] uppercase text-[#F5F2FF]/92 transition-all duration-200 group-hover:-translate-x-0.5 group-hover:text-[#FFFFFF] group-data-[dragon-hover=true]/hero:text-[#D6B5FF] xl:text-[13px]">
                {item.label}
              </span>
              <span className="font-tech w-6 text-right text-[13px] font-bold text-[#B66AFF] transition-colors duration-200 group-hover:text-[#D6B5FF]">
                {item.code}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>

      <motion.p
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.65, delay: 0.85, ease: CINEMATIC_EASE }}
        className="font-tech max-w-[300px] pr-4 text-xs leading-[1.6] tracking-[0.09em] uppercase text-[#C4BCD6] xl:pr-5"
      >
        Interactive 3D Sentinel
        <br />
        Move cursor or click to trigger particle physics
      </motion.p>
    </motion.aside>
  )
}
