import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Briefcase, Building2, Calendar, Code2, Cpu, GitBranch } from 'lucide-react'
import { EXPERIENCES, HACKATHON_PARTICIPATIONS } from '../../data/portfolioData'
import { HoloSurface } from '../common/HoloSurface'
import { SectionHeader } from '../common/SectionHeader'
import { CINEMATIC_EASE } from '../motion/constants'

interface ExperienceCardItem {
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

function getEntryIcon(entry: ExperienceCardItem) {
  if (entry.kind === 'internship') return Briefcase
  if (entry.id === 'robochipx-2026') return Cpu
  if (entry.id === 'sih-2026') return Code2
  return GitBranch
}

export function ExperienceSection() {
  const prefersReduced = useReducedMotion()

  const experienceCards: ExperienceCardItem[] = [
    ...EXPERIENCES.map((exp) => ({
      id: exp.id,
      kind: 'internship' as const,
      badgeLabels: [exp.status],
      title: exp.position,
      subtitle: 'AI/ML INTERNSHIP',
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
            indexCode="04 // EXPERIENCE"
            heading="Where Learning Meets Engineering."
            subtitle="Applied AI/ML internship execution paired with competitive engineering hackathons."
          />
        </div>

        <div
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7"
          data-ui-interactive="true"
        >
          {experienceCards.map((entry, idx) => {
            const Icon = getEntryIcon(entry)

            return (
              <motion.article
                key={entry.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.68, delay: idx * 0.08, ease: CINEMATIC_EASE }}
                className="h-full"
              >
                <HoloSurface
                  variant="plane"
                  className="group h-full border border-[#302044]/90 p-6 transition-all duration-300 hover:border-[#B66AFF]/60 hover:shadow-[0_24px_56px_-22px_rgba(120,0,255,0.45)] sm:p-7 lg:p-8"
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      {/* Status Badges & Category Icon */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {entry.badgeLabels.map((statusLabel, sIdx) => (
                            <span
                              key={statusLabel}
                              className={`font-tech px-3 py-1 text-[11px] font-medium tracking-[0.13em] uppercase ${
                                sIdx === 1 || entry.kind === 'internship'
                                  ? 'border-l-2 border-[#D6B5FF] bg-[#7800FF]/20 text-[#F5F2FF]'
                                  : 'border-l-2 border-[#7800FF] bg-[#10091B]/85 text-[#D6B5FF]'
                              }`}
                            >
                              {statusLabel}
                            </span>
                          ))}
                        </div>

                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#302044] bg-[#050505]/75 transition-all duration-300 group-hover:border-[#B66AFF] group-hover:shadow-[0_0_20px_rgba(120,0,255,0.35)]">
                          <Icon
                            className="h-4.5 w-4.5 text-[#B66AFF] transition-transform duration-300 group-hover:scale-110 group-hover:text-[#D6B5FF]"
                            aria-hidden="true"
                          />
                        </span>
                      </div>

                      {/* Role Title & Track Subtitle */}
                      <div className="mt-5">
                        <h3 className="font-display text-2xl font-bold tracking-tight text-[#F5F2FF] transition-colors group-hover:text-[#D6B5FF] sm:text-[1.75rem]">
                          {entry.title}
                        </h3>
                        <p className="font-tech mt-1.5 text-xs font-medium tracking-[0.11em] uppercase text-[#B66AFF] sm:text-[13px]">
                          {entry.subtitle}
                        </p>
                      </div>

                      {/* Organization & Period Metadata */}
                      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#C8C0DA]">
                        <span className="inline-flex items-center gap-2 font-medium text-[#F5F2FF]/90">
                          <Building2 className="h-4 w-4 shrink-0 text-[#7800FF]" aria-hidden="true" />
                          <span>{entry.organization}</span>
                        </span>
                        {entry.period ? (
                          <span className="font-tech inline-flex items-center gap-2 text-xs font-medium tracking-[0.09em] uppercase text-[#D6B5FF]">
                            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#B66AFF]" aria-hidden="true" />
                            <span>{entry.period}</span>
                          </span>
                        ) : null}
                      </div>

                      <div
                        className="holo-beam-left my-5 h-px w-full opacity-55 transition-opacity duration-300 group-hover:opacity-90"
                        aria-hidden="true"
                      />

                      {/* Description or Responsibilities List */}
                      {entry.description ? (
                        <p className="text-[15px] leading-[1.68] text-[#C8C0DA]">
                          {entry.description}
                        </p>
                      ) : null}

                      {entry.bullets && entry.bullets.length > 0 ? (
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
                    </div>

                    {/* Card Footer: Tags or Official Link */}
                    {(entry.tags && entry.tags.length > 0) || entry.websiteUrl ? (
                      <div className="mt-6 pt-2">
                        {entry.tags && entry.tags.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {entry.tags.map((tag) => (
                              <span
                                key={tag}
                                className="font-tech border border-[#302044] bg-[#050505]/70 px-3 py-1.5 text-xs font-medium tracking-[0.09em] uppercase text-[#E4D4FF] transition-colors group-hover:border-[#7800FF]/60"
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
                            className="holo-reticle font-tech mt-3 inline-flex items-center gap-2 bg-[#050505]/75 px-4 py-2 text-xs font-medium tracking-[0.12em] uppercase text-[#F5F2FF] transition-all hover:text-[#D6B5FF] hover:shadow-[0_0_18px_rgba(120,0,255,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                          >
                            <span>Official Website</span>
                            <ArrowUpRight className="h-4 w-4 text-[#B66AFF]" aria-hidden="true" />
                          </a>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </HoloSurface>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
