import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, Briefcase, Calendar, Code2, Cpu, GitBranch, MapPin } from 'lucide-react'
import { useRef } from 'react'
import { EXPERIENCES, HACKATHON_PARTICIPATIONS } from '../../data/portfolioData'
import { HoloSurface } from '../common/HoloSurface'
import { SectionHeader } from '../common/SectionHeader'
import { CINEMATIC_EASE } from '../motion/constants'

interface TimelineEntry {
  id: string
  kind: 'internship' | 'hackathon'
  badgeLabels: string[]
  title: string
  subtitle: string
  organization: string
  period?: string
  description?: string
  bullets?: string[]
  tags?: string[]
  websiteUrl?: string
}

function getEntryIcon(entry: TimelineEntry) {
  if (entry.kind === 'internship') return Briefcase
  if (entry.id === 'robochipx-2026') return Cpu
  if (entry.id === 'sih-2026') return Code2
  return GitBranch
}

export function ExperienceSection() {
  const timelineRef = useRef<HTMLDivElement>(null)
  const prefersReduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 0.82', 'end 0.45'],
  })

  const lineScaleY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [1, 1] : [0, 1])

  // Chronological luminous timeline uniting active BICS Global AI/ML internship + Hackathon recognition
  const timelineEntries: TimelineEntry[] = [
    ...EXPERIENCES.map((exp) => ({
      id: exp.id,
      kind: 'internship' as const,
      badgeLabels: [exp.status, 'AI/ML INTERNSHIP'],
      title: exp.position,
      subtitle: exp.organization,
      organization: exp.organization,
      period: exp.period,
      bullets: exp.bullets,
      tags: exp.focusTags,
    })),
    ...HACKATHON_PARTICIPATIONS.map((h) => ({
      id: h.id,
      kind: 'hackathon' as const,
      badgeLabels: h.statuses,
      title: h.title,
      subtitle: h.event,
      organization: h.organization,
      period: h.date,
      description: h.description,
      websiteUrl: h.websiteUrl,
    })),
  ]

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative overflow-hidden bg-gradient-to-b from-[#050505] via-[#0B0B12] to-[#050505] px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20"
    >
      <div className="holo-beam-h mx-auto mb-8 max-w-6xl opacity-75 lg:mb-10" aria-hidden="true" />

      <div
        className="holo-ambient-orb pointer-events-none absolute top-1/2 -left-28 h-[500px] w-[500px] -translate-y-1/2 rounded-full opacity-75"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div id="experience-heading">
          <SectionHeader
            indexCode="04 // EXPERIENCE & TIMELINE"
            heading="Where Learning Meets Engineering."
            subtitle="A continuous chronological stream linking industry AI/ML internship execution with competitive engineering hackathons."
          />
        </div>

        {/* Luminous Vertical Timeline Spine (Left-aligned on mobile/tablet, Centered on lg desktop) */}
        <div ref={timelineRef} className="relative pl-8 sm:pl-12 lg:pl-0" data-ui-interactive="true">
          {/* Dim base rail */}
          <div
            className="absolute top-2 bottom-2 left-2.5 w-px bg-[#302044]/75 sm:left-4 lg:left-1/2 lg:-translate-x-1/2"
            aria-hidden="true"
          />
          {/* Scroll-drawn neon-purple laser conduit */}
          <motion.div
            style={{ scaleY: lineScaleY, originY: 0, willChange: 'transform' }}
            className="absolute top-2 bottom-2 left-2.5 w-[2px] bg-gradient-to-b from-[#D6B5FF] via-[#7800FF] to-[#B66AFF] shadow-[0_0_16px_rgba(120,0,255,0.65)] sm:left-4 lg:left-1/2 lg:-translate-x-1/2"
            aria-hidden="true"
          />

          <div className="space-y-8 lg:space-y-10">
            {timelineEntries.map((entry, idx) => {
              const Icon = getEntryIcon(entry)
              const isLeftBranch = idx % 2 === 0

              return (
                <motion.article
                  key={entry.id}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.7, delay: idx * 0.08, ease: CINEMATIC_EASE }}
                  className="relative lg:grid lg:grid-cols-2 lg:gap-12"
                >
                  {/* Luminous timeline diamond node */}
                  <span
                    className={`absolute top-6 left-[5px] z-20 flex h-3.5 w-3.5 rotate-45 items-center justify-center border border-[#D6B5FF] sm:left-[11px] lg:left-1/2 lg:-translate-x-1/2 ${
                      entry.kind === 'internship'
                        ? 'tech-dot bg-[#7800FF] shadow-[0_0_14px_rgba(182,106,255,0.8)]'
                        : 'bg-[#10091B]'
                    }`}
                    aria-hidden="true"
                  />

                  {/* Desktop Opposite Floating Metadata Beacon */}
                  <div
                    className={`hidden lg:flex lg:flex-col lg:justify-start lg:pt-4 ${
                      isLeftBranch
                        ? 'lg:col-start-2 lg:items-start lg:text-left'
                        : 'lg:col-start-1 lg:row-start-1 lg:items-end lg:text-right'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-3 ${
                        isLeftBranch ? 'flex-row' : 'flex-row-reverse'
                      }`}
                    >
                      <span className="h-px w-10 bg-gradient-to-r from-[#7800FF] to-[#B66AFF]" aria-hidden="true" />
                      <span className="font-tech text-xs font-medium tracking-[0.13em] uppercase text-[#D6B5FF]">
                        NODE 0{idx + 1} // {entry.kind === 'internship' ? 'INDUSTRY ROLE' : 'HACKATHON'}
                      </span>
                    </div>

                    {entry.period ? (
                      <div className="font-tech mt-3 inline-flex items-center gap-2 border-b border-[#302044] pb-1.5 text-[13px] font-medium tracking-[0.1em] uppercase text-[#B66AFF]">
                        <Calendar className="h-4 w-4 text-[#D6B5FF]" aria-hidden="true" />
                        <span>{entry.period}</span>
                      </div>
                    ) : null}

                    <p className="mt-2 max-w-xs text-sm text-[#C4BCD6]">
                      {entry.organization}
                    </p>
                  </div>

                  {/* Primary Open Holographic Timeline Branch */}
                  <div
                    className={
                      isLeftBranch
                        ? 'lg:col-start-1 lg:row-start-1'
                        : 'lg:col-start-2'
                    }
                  >
                    <HoloSurface
                      variant={entry.kind === 'internship' ? 'chamfer' : 'plane'}
                      className="p-6 sm:p-7"
                    >
                      {/* Floating status indicators */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {entry.badgeLabels.map((statusLabel, sIdx) => (
                            <span
                              key={statusLabel}
                              className={`font-tech px-3 py-1 text-[11px] font-medium tracking-[0.13em] uppercase ${
                                sIdx === 1 || entry.kind === 'internship'
                                  ? 'border-l-2 border-[#D6B5FF] bg-[#7800FF]/20 text-[#F5F2FF]'
                                  : 'border-l-2 border-[#7800FF] bg-[#10091B]/80 text-[#D6B5FF]'
                              }`}
                            >
                              {statusLabel}
                            </span>
                          ))}
                        </div>
                        <Icon className="h-4.5 w-4.5 text-[#B66AFF]" aria-hidden="true" />
                      </div>

                      <div className="mt-4">
                        <h3 className="font-display text-2xl font-bold text-[#F5F2FF] sm:text-3xl">
                          {entry.title}
                        </h3>
                        <p className="font-tech mt-1.5 text-xs font-medium tracking-[0.11em] uppercase text-[#B66AFF] sm:text-[13px]">
                          {entry.subtitle}
                        </p>
                      </div>

                      {/* Mobile/tablet inline date & org metadata */}
                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-[#C4BCD6] lg:hidden">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-[#7800FF]" aria-hidden="true" />
                          {entry.organization}
                        </span>
                        {entry.period ? (
                          <span className="inline-flex items-center gap-1.5 text-[#D6B5FF]">
                            <Calendar className="h-4 w-4 text-[#B66AFF]" aria-hidden="true" />
                            {entry.period}
                          </span>
                        ) : null}
                      </div>

                      <div className="holo-beam-left my-4 h-px w-full opacity-55" aria-hidden="true" />

                      {entry.bullets ? (
                        <ul className="space-y-2.5">
                          {entry.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-3 text-[15px] leading-relaxed text-[#F5F2FF]/92"
                            >
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#B66AFF]" aria-hidden="true" />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {entry.description ? (
                        <p className="text-[15px] leading-relaxed text-[#C4BCD6]">
                          {entry.description}
                        </p>
                      ) : null}

                      {entry.tags && entry.tags.length > 0 ? (
                        <div className="mt-5 flex flex-wrap gap-2.5">
                          {entry.tags.map((tag) => (
                            <span
                              key={tag}
                              className="font-tech border-b border-[#7800FF]/55 bg-[#050505]/60 px-3 py-1.5 text-xs font-medium tracking-[0.09em] uppercase text-[#E4D4FF]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      {entry.websiteUrl ? (
                        <a
                          href={entry.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="holo-reticle font-tech mt-5 inline-flex items-center gap-2 bg-[#050505]/70 px-4 py-2 text-xs font-medium tracking-[0.12em] uppercase text-[#F5F2FF] transition-all hover:text-[#D6B5FF] hover:shadow-[0_0_18px_rgba(120,0,255,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                        >
                          <span>Official Website</span>
                          <ArrowUpRight className="h-4 w-4 text-[#B66AFF]" aria-hidden="true" />
                        </a>
                      ) : null}
                    </HoloSurface>
                  </div>
                </motion.article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
