import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { EXPLORE_BUILD_ITEMS, RESEARCH_INTERESTS } from '../../data/portfolioData'
import { HoloSurface } from '../common/HoloSurface'
import { CINEMATIC_EASE } from '../motion/constants'
import { FadeIn } from '../motion/FadeIn'

export function ExploreBuildSection() {
  const [activeDomainIdx, setActiveDomainIdx] = useState(0)
  const prefersReduced = useReducedMotion()
  const activeDomain = EXPLORE_BUILD_ITEMS[activeDomainIdx]

  return (
    <section
      id="explore"
      aria-labelledby="explore-heading"
      className="relative overflow-hidden bg-gradient-to-b from-[#050505] via-[#0B0B12] to-[#050505] px-5 py-14 text-[#F5F2FF] sm:px-8 sm:py-16 md:px-12 lg:py-20"
    >
      <div className="holo-beam-h mx-auto mb-8 max-w-6xl opacity-70 lg:mb-10" aria-hidden="true" />

      <div
        className="holo-ambient-orb pointer-events-none absolute top-1/3 right-[-12%] h-[520px] w-[520px] rounded-full opacity-75"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl" data-ui-interactive="true">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT STICKY EDITORIAL & HOLOGRAPHIC SCOPE READOUT */}
          <div className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-24">
              <FadeIn y={28} className="space-y-4">
                <div className="font-tech flex items-center gap-3 text-xs font-medium tracking-[0.14em] uppercase text-[#B66AFF] sm:text-[13px]">
                  <span className="h-px w-8 bg-[#7800FF]" aria-hidden="true" />
                  <span>AREAS OF ACTIVE EXPLORATION</span>
                </div>
                <h2
                  id="explore-heading"
                  className="font-display portfolio-heading-gradient text-[clamp(2.4rem,5.4vw,4.1rem)] font-bold uppercase leading-[0.94] tracking-tight"
                >
                  What I Explore &amp; Build
                </h2>
              </FadeIn>

              {/* Floating Live Focus Scope Indicator */}
              <HoloSurface variant="plane" className="hidden p-6 lg:block">
                <div className="relative">
                  <span
                    className="font-display pointer-events-none block text-6xl font-bold tracking-tight text-[#7800FF]/25 select-none"
                    aria-hidden="true"
                  >
                    {activeDomain.number}
                  </span>
                  <div className="-mt-6 space-y-2">
                    <span className="font-tech block text-xs font-medium tracking-[0.12em] uppercase text-[#B66AFF]">
                      ACTIVE VECTOR // {activeDomain.tag}
                    </span>
                    <h3 className="font-display text-xl font-semibold text-[#F5F2FF]">
                      {activeDomain.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#C4BCD6]">
                      {activeDomain.description}
                    </p>
                  </div>
                </div>
              </HoloSurface>

              {/* Floating Research Topics Nebula Cloud (unboxed typographic labels) */}
              <FadeIn delay={0.14} y={18} className="space-y-3">
                <span className="font-tech block text-xs font-medium tracking-[0.14em] uppercase text-[#C4BCD6]">
                  RESEARCH INTEREST CLUSTERS
                </span>
                <div className="flex flex-wrap gap-x-4 gap-y-2.5">
                  {RESEARCH_INTERESTS.map((topic, idx) => (
                    <span
                      key={topic.title}
                      className={`font-tech inline-flex items-center gap-1.5 border-b border-[#302044]/75 pb-1 text-xs font-medium tracking-[0.09em] uppercase transition-colors hover:border-[#B66AFF] hover:text-[#D6B5FF] ${
                        idx % 2 === 0 ? 'text-[#F5F2FF]/92' : 'text-[#C8C0DA]'
                      }`}
                    >
                      <span className="h-1.5 w-1.5 bg-[#B66AFF]" aria-hidden="true" />
                      {topic.title}
                    </span>
                  ))}
                </div>
              </FadeIn>
            </div>
          </div>

          {/* RIGHT STAGGERED DOMAIN STRATA (open editorial rhythm with glowing sweep lines) */}
          <div className="space-y-4 sm:space-y-5 lg:col-span-8">
            {EXPLORE_BUILD_ITEMS.map((item, idx) => {
              const isActive = idx === activeDomainIdx
              const staggeredOffset = idx % 2 === 1 ? 'md:ml-10' : 'md:mr-6'

              return (
                <motion.article
                  key={item.number}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.65, delay: idx * 0.07, ease: CINEMATIC_EASE }}
                  onMouseEnter={() => setActiveDomainIdx(idx)}
                  onFocus={() => setActiveDomainIdx(idx)}
                  tabIndex={0}
                  className={`group relative cursor-default transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B66AFF] ${staggeredOffset}`}
                >
                  <HoloSurface
                    variant={isActive ? 'plane' : 'open'}
                    className={`p-5 transition-all duration-300 sm:p-7 ${
                      isActive ? 'translate-x-1' : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
                      <span
                        className={`font-display shrink-0 text-[clamp(2.5rem,5vw,4.25rem)] leading-none font-bold tracking-tight transition-colors duration-300 ${
                          isActive
                            ? 'text-[#B66AFF]'
                            : 'text-[#302044] group-hover:text-[#B66AFF]/80'
                        }`}
                      >
                        {item.number}
                      </span>

                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-[clamp(1.25rem,2.2vw,1.75rem)] font-semibold tracking-tight uppercase text-[#F5F2FF] transition-colors group-hover:text-[#D6B5FF]">
                            {item.title}
                          </h3>
                          <span className="font-tech border-l-2 border-[#7800FF] pl-2.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#D6B5FF]">
                            {item.tag}
                          </span>
                        </div>
                        <p className="text-[15px] leading-relaxed text-[#C4BCD6] sm:text-base">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`holo-beam-left mt-5 h-px w-full transition-opacity duration-300 ${
                        isActive ? 'opacity-90' : 'opacity-35 group-hover:opacity-75'
                      }`}
                      aria-hidden="true"
                    />
                  </HoloSurface>
                </motion.article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
