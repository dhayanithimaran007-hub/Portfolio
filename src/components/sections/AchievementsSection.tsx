import { motion, useReducedMotion } from 'framer-motion'
import { GraduationCap } from 'lucide-react'
import { ACHIEVEMENTS } from '../../data/portfolioData'
import { AnimatedMetricValue } from '../common/AnimatedMetricValue'
import { SectionHeader } from '../common/SectionHeader'
import { CINEMATIC_EASE } from '../motion/constants'

const STAGGER_OFFSET_CLASSES = ['md:mt-0', 'md:mt-3', 'md:mt-6']

export function AchievementsSection() {
  const prefersReduced = useReducedMotion()
  const academicCards = ACHIEVEMENTS.filter((item) => item.category === 'Academic Performance')

  return (
    <section
      id="achievements"
      aria-labelledby="achievements-heading"
      className="relative overflow-hidden bg-[#050505] px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20"
    >
      <div className="holo-beam-h mx-auto mb-8 max-w-6xl opacity-75 lg:mb-10" aria-hidden="true" />

      <div
        className="holo-ambient-orb pointer-events-none absolute top-16 -right-24 h-[480px] w-[480px] rounded-full"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div id="achievements-heading">
          <SectionHeader
            indexCode="03 // ACHIEVEMENTS"
            heading="Academic Rigor & Milestones."
            subtitle="Consistent academic performance spanning secondary distinction and undergraduate Computer Science studies."
          />
        </div>

        {/* Typographic Staggered Academic Panorama (No Rectangular Boxes) */}
        <div>
          <div className="mb-6 flex items-center gap-3">
            <span className="h-1.5 w-1.5 bg-[#B66AFF]" aria-hidden="true" />
            <p className="font-tech text-xs font-medium tracking-[0.15em] uppercase text-[#D6B5FF]">
              ACADEMIC PERFORMANCE // TYPOGRAPHIC LEDGER
            </p>
          </div>

          <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-3 md:gap-8">
            {academicCards.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.7, delay: idx * 0.1, ease: CINEMATIC_EASE }}
                className={`group relative ${STAGGER_OFFSET_CLASSES[idx % STAGGER_OFFSET_CLASSES.length]}`}
              >
                <div className="border-l border-[#7800FF]/65 pl-5 transition-colors duration-300 group-hover:border-[#D6B5FF]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-tech text-[11px] font-medium tracking-[0.14em] uppercase text-[#B66AFF]">
                      0{idx + 1} // {item.category}
                    </span>
                    <GraduationCap
                      className="h-4.5 w-4.5 text-[#C4BCD6] transition-colors group-hover:text-[#D6B5FF]"
                      aria-hidden="true"
                    />
                  </div>

                  {/* Oversized Sculptural Animated Value */}
                  <div className="font-display portfolio-heading-gradient mt-4 text-[clamp(3rem,5.5vw,4.5rem)] leading-[0.95] font-bold tracking-tight transition-transform duration-300 group-hover:translate-x-1">
                    <AnimatedMetricValue
                      numericValue={item.numericValue}
                      decimals={item.decimals}
                      suffix={item.suffix}
                      fallback={item.valueLabel}
                    />
                  </div>

                  <h3 className="font-tech mt-3 text-sm font-semibold tracking-[0.12em] uppercase text-[#F5F2FF]">
                    {item.title}
                  </h3>

                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#C4BCD6]">
                    {item.subtitle}
                  </p>
                </div>

                <div className="holo-beam-left mt-5 h-px w-full opacity-50 transition-opacity duration-300 group-hover:opacity-95" aria-hidden="true" />
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
