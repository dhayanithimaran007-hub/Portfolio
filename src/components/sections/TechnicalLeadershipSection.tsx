import { motion, useReducedMotion } from 'framer-motion'
import { Blocks, Building2, Layers, ShieldCheck } from 'lucide-react'
import { ORGANIZATION_ROLES } from '../../data/portfolioData'
import { HoloSurface } from '../common/HoloSurface'
import { CINEMATIC_EASE } from '../motion/constants'
import { FadeIn } from '../motion/FadeIn'

/**
 * Standalone prominent Technical Leadership showcase positioned directly above
 * the chronological Experience & Hackathon timeline.
 */
export function TechnicalLeadershipSection() {
  const prefersReduced = useReducedMotion()
  const primaryRole = ORGANIZATION_ROLES[0]

  if (!primaryRole) return null

  return (
    <section
      id="technical-leadership"
      aria-labelledby="technical-leadership-heading"
      className="relative overflow-hidden bg-[#050505] px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20"
    >
      {/* Top ambient laser beam separator */}
      <div className="holo-beam-h mx-auto mb-8 max-w-6xl opacity-75 lg:mb-10" aria-hidden="true" />

      {/* Subtle violet ambient backdrop depth */}
      <div
        className="holo-ambient-orb pointer-events-none absolute top-1/2 -right-28 h-[480px] w-[480px] -translate-y-1/2 rounded-full opacity-75"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl" data-ui-interactive="true">
        {/* Section Eyebrow & Standalone Display Heading */}
        <FadeIn y={22} duration={0.68} className="mb-8 space-y-3 lg:mb-10">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#7800FF]" aria-hidden="true" />
            <span className="font-tech text-xs font-medium tracking-[0.16em] uppercase text-[#B66AFF] sm:text-[13px]">
              LEADERSHIP AFFILIATION // {primaryRole.institution}
            </span>
          </div>

          <h2
            id="technical-leadership-heading"
            className="font-display portfolio-heading-gradient max-w-4xl text-[clamp(2.25rem,5.2vw,3.6rem)] leading-[0.98] font-bold tracking-tight"
          >
            Technical Associate.
          </h2>
        </FadeIn>

        {/* Visually Distinct Asymmetric Showcase: Editorial Chamfer Spotlight + Identity Matrix */}
        <div className="grid grid-cols-1 items-stretch gap-7 lg:grid-cols-12 lg:gap-8">
          {/* Left Focal Spotlight Card */}
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.72, ease: CINEMATIC_EASE }}
            className="lg:col-span-7"
          >
            <HoloSurface
              variant="chamfer"
              depth
              className="group relative flex h-full flex-col justify-between border-t border-[#B66AFF]/45 p-6 shadow-[0_24px_60px_-20px_rgba(120,0,255,0.42)] transition-all duration-300 sm:p-8 lg:p-9"
            >
              {/* Subtle top-corner architectural reticle accents */}
              <span
                className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t border-r border-[#B66AFF]/65"
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#7800FF]/65"
                aria-hidden="true"
              />

              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-tech inline-flex items-center gap-2 border-l-2 border-[#D6B5FF] bg-[#7800FF]/24 px-3 py-1 text-[11px] font-semibold tracking-[0.13em] uppercase text-[#F5F2FF]">
                      <span className="tech-dot h-1.5 w-1.5 bg-[#D6B5FF]" aria-hidden="true" />
                      {primaryRole.role}
                    </span>
                    <span className="font-tech border-l-2 border-[#7800FF] bg-[#10091B]/85 px-3 py-1 text-[11px] font-medium tracking-[0.13em] uppercase text-[#D6B5FF]">
                      STUDENT ORGANIZATION
                    </span>
                  </div>

                  <span className="inline-flex h-10 w-10 items-center justify-center border border-[#302044] bg-[#050505]/75 transition-all duration-300 group-hover:border-[#B66AFF] group-hover:shadow-[0_0_20px_rgba(120,0,255,0.35)]">
                    <Blocks
                      className="h-5 w-5 text-[#B66AFF] transition-transform duration-300 group-hover:scale-110 group-hover:text-[#D6B5FF]"
                      aria-hidden="true"
                    />
                  </span>
                </div>

                <div className="mt-6">
                  <h3 className="font-display-condensed text-[clamp(2rem,4.5vw,3.35rem)] leading-[0.96] font-extrabold tracking-tight text-[#F5F2FF] transition-colors group-hover:text-[#D6B5FF]">
                    {primaryRole.organization}
                  </h3>
                  <p className="font-tech mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold tracking-[0.12em] uppercase text-[#B66AFF] sm:text-[13px]">
                    <span className="text-[#D6B5FF]">{primaryRole.role}</span>
                    <span aria-hidden="true">//</span>
                    <span>{primaryRole.institution}</span>
                  </p>
                </div>

                <div className="holo-beam-left my-5 h-px w-full opacity-65" aria-hidden="true" />

                <p className="max-w-2xl text-[15.5px] leading-[1.72] text-[#C8C0DA] sm:text-base">
                  {primaryRole.summary}
                </p>
              </div>

              <div className="holo-beam-left mt-6 h-px w-full opacity-35 transition-opacity duration-300 group-hover:opacity-85" aria-hidden="true" />
            </HoloSurface>
          </motion.div>

          {/* Right Modular Affiliation & Category Telemetry Stack */}
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.72, delay: 0.1, ease: CINEMATIC_EASE }}
            className="flex flex-col justify-between gap-4 lg:col-span-5"
          >
            <HoloSurface variant="plane" className="group p-5 transition-all duration-300 hover:border-[#B66AFF]">
              <div className="flex items-start justify-between gap-3">
                <div className="border-l-2 border-[#7800FF] pl-3.5">
                  <span className="font-tech block text-[11px] font-medium tracking-[0.14em] uppercase text-[#B66AFF]">
                    DESIGNATION // ROLE
                  </span>
                  <span className="font-display mt-1 block text-xl font-bold text-[#F5F2FF] transition-colors group-hover:text-[#D6B5FF] sm:text-2xl">
                    {primaryRole.role}
                  </span>
                </div>
                <ShieldCheck
                  className="h-4.5 w-4.5 shrink-0 text-[#D6B5FF]/85 transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                />
              </div>
            </HoloSurface>

            <HoloSurface variant="plane" className="group p-5 transition-all duration-300 hover:border-[#B66AFF]">
              <div className="flex items-start justify-between gap-3">
                <div className="border-l-2 border-[#B66AFF] pl-3.5">
                  <span className="font-tech block text-[11px] font-medium tracking-[0.14em] uppercase text-[#B66AFF]">
                    INSTITUTION AFFILIATION
                  </span>
                  <span className="font-display mt-1 block text-lg font-bold text-[#F5F2FF] transition-colors group-hover:text-[#D6B5FF] sm:text-xl">
                    {primaryRole.institution}
                  </span>
                </div>
                <Building2
                  className="h-4.5 w-4.5 shrink-0 text-[#B66AFF] transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                />
              </div>
            </HoloSurface>

            <HoloSurface variant="plane" className="group p-5 transition-all duration-300 hover:border-[#B66AFF]">
              <div className="flex items-start justify-between gap-3">
                <div className="border-l-2 border-[#302044] pl-3.5 transition-colors group-hover:border-[#D6B5FF]">
                  <span className="font-tech block text-[11px] font-medium tracking-[0.14em] uppercase text-[#B66AFF]">
                    CATEGORY
                  </span>
                  <span className="font-display mt-1 block text-lg font-bold text-[#F5F2FF] transition-colors group-hover:text-[#D6B5FF] sm:text-xl">
                    {primaryRole.category}
                  </span>
                </div>
                <Layers
                  className="h-4.5 w-4.5 shrink-0 text-[#C4BCD6] transition-transform duration-300 group-hover:scale-110 group-hover:text-[#D6B5FF]"
                  aria-hidden="true"
                />
              </div>
            </HoloSurface>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
