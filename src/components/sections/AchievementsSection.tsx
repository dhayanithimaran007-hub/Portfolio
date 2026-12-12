import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight,
  Briefcase,
  Building2,
  Calendar,
  Code2,
  Cpu,
  GitBranch,
  GraduationCap,
  MapPin,
} from 'lucide-react'
import {
  ACHIEVEMENTS,
  HACKATHON_PARTICIPATIONS,
} from '../../data/portfolioData'
import { AnimatedMetricValue } from '../common/AnimatedMetricValue'
import { HoloSurface } from '../common/HoloSurface'
import { SectionHeader } from '../common/SectionHeader'
import { CINEMATIC_EASE } from '../motion/constants'

function getHackathonIcon(id: string) {
  if (id === 'robochipx-2026') return Cpu
  if (id === 'sih-2026') return Code2
  return GitBranch
}

const STAGGER_OFFSET_CLASSES = ['md:mt-0', 'md:mt-3', 'md:mt-6']

export function AchievementsSection() {
  const prefersReduced = useReducedMotion()
  const academicCards = ACHIEVEMENTS.filter((item) => item.category === 'Academic Performance')
  const internshipCards = ACHIEVEMENTS.filter((item) => item.category === 'Internship Experience')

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
            heading="Academic Rigor & Practical Recognition."
            subtitle="Distinct milestones spanning academic consistency, hackathon participation, and active AI/ML industry training."
          />
        </div>

        {/* Typographic Staggered Academic Panorama (No Rectangular Boxes) */}
        <div className="mb-12">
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
                viewport={{ once: true, amount: 0.25 }}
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

        {/* Balanced 2x2 Open Holographic Recognition Matrix (Hackathons + BICS Global) */}
        <div>
          <div className="mb-6 flex items-center gap-3">
            <span className="h-1.5 w-1.5 bg-[#7800FF]" aria-hidden="true" />
            <p className="font-tech text-xs font-medium tracking-[0.15em] uppercase text-[#D6B5FF]">
              HACKATHON PARTICIPATION &amp; INDUSTRY INTERNSHIP
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7" data-ui-interactive="true">
            {HACKATHON_PARTICIPATIONS.map((hackathon, idx) => {
              const HackathonIcon = getHackathonIcon(hackathon.id)
              return (
                <motion.article
                  key={hackathon.id}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.65, delay: 0.06 + idx * 0.08, ease: CINEMATIC_EASE }}
                >
                  <HoloSurface variant="plane" className="group h-full p-6 sm:p-7">
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex flex-wrap items-center gap-2">
                            {hackathon.statuses.map((statusLabel, sIdx) => (
                              <span
                                key={statusLabel}
                                className={`font-tech px-3 py-1 text-[11px] font-medium tracking-[0.13em] uppercase ${
                                  sIdx === 1
                                    ? 'border-l-2 border-[#D6B5FF] bg-[#B66AFF]/18 text-[#F5F2FF]'
                                    : 'border-l-2 border-[#7800FF] bg-[#7800FF]/18 text-[#D6B5FF]'
                                }`}
                              >
                                {statusLabel}
                              </span>
                            ))}
                          </div>
                          <HackathonIcon
                            className="h-4.5 w-4.5 shrink-0 text-[#B66AFF] transition-transform duration-300 group-hover:scale-110 group-hover:text-[#D6B5FF]"
                            aria-hidden="true"
                          />
                        </div>

                        <h3 className="font-display mt-5 text-2xl font-bold text-[#F5F2FF] transition-colors group-hover:text-[#D6B5FF] sm:text-3xl">
                          {hackathon.title}
                        </h3>
                        <p className="font-tech mt-1.5 text-xs font-medium tracking-[0.11em] uppercase text-[#B66AFF]">
                          {hackathon.event}
                        </p>

                        <div className="mt-4 space-y-1.5 text-sm text-[#C4BCD6]">
                          <div className="flex items-start gap-2">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7800FF]" aria-hidden="true" />
                            <span>{hackathon.organization}</span>
                          </div>
                          {hackathon.date ? (
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 shrink-0 text-[#7800FF]" aria-hidden="true" />
                              <span>{hackathon.date}</span>
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <div className="mt-6 pt-4">
                        <div className="holo-beam-left mb-4 h-px w-full opacity-55" aria-hidden="true" />
                        <p className="text-[15px] leading-relaxed text-[#C4BCD6]">
                          {hackathon.description}
                        </p>
                        {hackathon.websiteUrl ? (
                          <a
                            href={hackathon.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="holo-reticle font-tech mt-4 inline-flex items-center gap-2 bg-[#0B0B12]/80 px-4 py-2 text-xs font-medium tracking-[0.12em] uppercase text-[#F5F2FF] transition-all hover:text-[#D6B5FF] hover:shadow-[0_0_18px_rgba(120,0,255,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                          >
                            <span>Official Website</span>
                            <ArrowUpRight className="h-4 w-4 text-[#B66AFF]" aria-hidden="true" />
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </HoloSurface>
                </motion.article>
              )
            })}

            {/* BICS GLOBAL Industry Experience Recognition */}
            {internshipCards.map((item) => (
              <motion.article
                key={item.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.65, delay: 0.28, ease: CINEMATIC_EASE }}
              >
                <HoloSurface variant="chamfer" className="group h-full p-6 sm:p-7">
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <span className="font-tech border-l-2 border-[#7800FF] bg-[#7800FF]/20 px-3 py-1 text-[11px] font-medium tracking-[0.13em] uppercase text-[#D6B5FF]">
                          {item.title}
                        </span>
                        <Briefcase
                          className="h-4.5 w-4.5 shrink-0 text-[#B66AFF] transition-colors group-hover:text-[#D6B5FF]"
                          aria-hidden="true"
                        />
                      </div>

                      <h3 className="font-display mt-5 text-2xl font-bold text-[#F5F2FF] transition-colors group-hover:text-[#D6B5FF] sm:text-3xl">
                        {item.valueLabel}
                      </h3>
                      <p className="font-tech mt-1.5 text-xs font-medium tracking-[0.11em] uppercase text-[#B66AFF]">
                        {item.title}
                      </p>

                      <div className="mt-4 flex items-center gap-2 text-sm text-[#C4BCD6]">
                        <Building2 className="h-4 w-4 shrink-0 text-[#7800FF]" aria-hidden="true" />
                        <span>{item.highlight ?? item.valueLabel}</span>
                      </div>
                    </div>

                    <div className="mt-6 pt-4">
                      <div className="holo-beam-left mb-4 h-px w-full opacity-55" aria-hidden="true" />
                      <p className="text-[15px] leading-relaxed text-[#C4BCD6]">{item.subtitle}</p>
                    </div>
                  </div>
                </HoloSurface>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
