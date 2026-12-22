import { motion, useReducedMotion } from 'framer-motion'
import { Cpu, MessageSquare } from 'lucide-react'
import { useState } from 'react'
import { SKILL_CATEGORIES } from '../../data/portfolioData'
import { HoloSurface } from '../common/HoloSurface'
import { CINEMATIC_EASE } from '../motion/constants'
import { FadeIn } from '../motion/FadeIn'

const CLUSTER_SPAN_CLASS: Record<string, string> = {
  ai: 'lg:col-span-7',
  ml: 'lg:col-span-5',
  programming: 'lg:col-span-4',
  backend: 'lg:col-span-4',
  tools: 'lg:col-span-4',
  communication: 'lg:col-span-12',
}

const CLUSTER_ORDER: string[] = ['ai', 'ml', 'programming', 'backend', 'tools', 'communication']

function getCategoryIcon(id: string) {
  return id === 'communication' ? MessageSquare : Cpu
}

export function SkillsSection() {
  const [selectedId, setSelectedId] = useState<string>('all')
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null)
  const prefersReduced = useReducedMotion()

  const orderedCategories = [...SKILL_CATEGORIES].sort(
    (a, b) => CLUSTER_ORDER.indexOf(a.id) - CLUSTER_ORDER.indexOf(b.id)
  )

  const visibleCategories =
    selectedId === 'all'
      ? orderedCategories
      : orderedCategories.filter((cat) => cat.id === selectedId)

  const totalSkillsCount = visibleCategories.reduce((sum, cat) => sum + cat.items.length, 0)

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative overflow-hidden bg-gradient-to-b from-[#050505] via-[#0B0B12] to-[#050505] px-5 pt-14 pb-10 sm:px-8 sm:pt-16 sm:pb-12 lg:px-12 lg:pt-20 lg:pb-12"
    >
      <div className="holo-beam-h mx-auto mb-8 max-w-6xl opacity-75 lg:mb-10" aria-hidden="true" />

      <div
        className="holo-ambient-orb pointer-events-none absolute top-1/4 left-1/2 h-[540px] w-[540px] -translate-x-1/2 rounded-full opacity-70"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl" data-ui-interactive="true">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.7, ease: CINEMATIC_EASE }}
            className="flex-1 space-y-3.5"
          >
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#7800FF]" aria-hidden="true" />
              <span className="font-tech text-xs font-medium tracking-[0.22em] uppercase text-[#B66AFF] sm:text-[13px]">
                05 // TECHNICAL SKILLS
              </span>
            </div>
            <h2
              id="skills-heading"
              className="font-display max-w-4xl text-[2.15rem] font-bold tracking-tight text-[#F5F2FF] sm:text-[2.65rem] lg:text-[3.125rem]"
            >
              Engineering Skill Topology.
            </h2>
            <p className="max-w-3xl text-base leading-[1.6] text-[#C8C0DA] sm:text-[17px] lg:text-[18px]">
              Connected capability domains spanning core languages, ML pipelines, generative AI orchestration, backend APIs, and technical communication.
            </p>
          </motion.div>

          <div className="shrink-0 border-l-2 border-[#7800FF] pl-4 md:mb-1">
            <span className="font-tech block text-xs font-medium tracking-[0.2em] uppercase text-[#B9B0CC] sm:text-[13px]">
              {hoveredSkill ? 'ACTIVE NODE FOCUS' : 'MAPPED CAPABILITIES'}
            </span>
            <span className="font-display mt-1 block text-xl font-bold text-[#D6B5FF] sm:text-2xl">
              {hoveredSkill ?? `${totalSkillsCount} ACTIVE NODES`}
            </span>
          </div>
        </div>

        {/* Sleek Open Hairline Filter Tabs */}
        <FadeIn
          delay={0.05}
          y={18}
          className="mt-8 mb-8 flex flex-wrap items-center gap-x-4 gap-y-3 pb-1"
        >
          <div role="tablist" aria-label="Filter skills by engineering domain" className="flex flex-wrap gap-2.5 sm:gap-3">
            <button
              type="button"
              role="tab"
              aria-selected={selectedId === 'all'}
              onClick={() => setSelectedId('all')}
              className={`font-tech border-b-2 px-3.5 py-2 text-xs font-medium tracking-[0.14em] uppercase transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF] sm:text-[13px] lg:text-[13.5px] ${
                selectedId === 'all'
                  ? 'border-[#B66AFF] bg-[#7800FF]/25 text-[#F5F2FF] shadow-[0_6px_22px_-6px_rgba(120,0,255,0.65)]'
                  : 'border-transparent text-[#C2BAD4] hover:border-[#302044] hover:text-[#F5F2FF]'
              }`}
            >
              ALL DOMAINS
            </button>

            {SKILL_CATEGORIES.map((category) => {
              const active = selectedId === category.id
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedId(category.id)}
                  className={`font-tech border-b-2 px-3.5 py-2 text-xs font-medium tracking-[0.14em] uppercase transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF] sm:text-[13px] lg:text-[13.5px] ${
                    active
                      ? 'border-[#B66AFF] bg-[#7800FF]/25 text-[#F5F2FF] shadow-[0_6px_22px_-6px_rgba(120,0,255,0.65)]'
                      : 'border-transparent text-[#C2BAD4] hover:border-[#302044] hover:text-[#F5F2FF]'
                  }`}
                >
                  {category.label}
                </button>
              )
            })}
          </div>
          <div className="holo-beam-left mt-1 h-px w-full opacity-55" aria-hidden="true" />
        </FadeIn>

        {/* Asymmetrical Modular Skill Constellation Map */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {visibleCategories.map((category, idx) => {
            const CategoryIcon = getCategoryIcon(category.id)
            const spanClass = selectedId === 'all' ? CLUSTER_SPAN_CLASS[category.id] : 'lg:col-span-12'
            const isHeroCluster = category.id === 'ai'
            const isWideHorizon = category.id === 'communication'

            return (
              <motion.article
                key={category.id}
                layout
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.6, delay: idx * 0.06, ease: CINEMATIC_EASE }}
                className={spanClass}
              >
                <HoloSurface
                  variant={isHeroCluster || isWideHorizon ? 'chamfer' : 'plane'}
                  className="group relative h-full p-6 sm:p-8"
                >
                  {/* Decorative faint topology connector grid inside hero AI hub */}
                  {isHeroCluster ? (
                    <svg
                      viewBox="0 0 400 180"
                      className="pointer-events-none absolute right-2 bottom-2 h-28 w-44 opacity-20"
                      aria-hidden="true"
                    >
                      <path
                        d="M20 140 L120 40 L250 110 L360 25"
                        fill="none"
                        stroke="#B66AFF"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                      <circle cx="20" cy="140" r="3" fill="#D6B5FF" />
                      <circle cx="120" cy="40" r="4" fill="#7800FF" />
                      <circle cx="250" cy="110" r="3" fill="#B66AFF" />
                      <circle cx="360" cy="25" r="4" fill="#D6B5FF" />
                    </svg>
                  ) : null}

                  <div
                    className={
                      isWideHorizon
                        ? 'flex flex-col justify-between gap-7 lg:flex-row lg:items-center'
                        : 'flex h-full flex-col justify-between'
                    }
                  >
                    <div className={isWideHorizon ? 'lg:max-w-lg' : ''}>
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="font-tech flex items-center gap-2.5 text-[15px] font-bold tracking-[0.14em] uppercase text-[#D6B5FF] sm:text-base lg:text-[16.5px]">
                          <CategoryIcon
                            className="h-4.5 w-4.5 shrink-0 text-[#B66AFF] transition-transform duration-300 group-hover:rotate-12 sm:h-5 sm:w-5"
                            aria-hidden="true"
                          />
                          <span>{category.label}</span>
                        </h3>
                        <span className="font-tech shrink-0 border-l-2 border-[#7800FF]/70 pl-3 text-xs font-medium tracking-[0.16em] uppercase text-[#D6B5FF] lg:text-[13px]">
                          {category.items.length} ITEMS
                        </span>
                      </div>

                      <div className="holo-beam-left mt-3.5 h-px w-full opacity-55" aria-hidden="true" />

                      <p className="mt-4 text-[15px] leading-[1.62] text-[#C4BCD6] sm:text-base lg:text-[17px]">
                        {category.summary}
                      </p>
                    </div>

                    {/* Floating Interactive Skill Nodes */}
                    <ul
                      className={`flex flex-wrap gap-3 ${
                        isWideHorizon ? 'lg:flex-1 lg:justify-end' : 'mt-7'
                      }`}
                    >
                      {category.items.map((skill, sIdx) => (
                        <li
                          key={skill}
                          onMouseEnter={() => setHoveredSkill(skill)}
                          onMouseLeave={() => setHoveredSkill(null)}
                          style={{ fontVariationSettings: "'wdth' 96, 'wght' 600" }}
                          className={`inline-flex cursor-default items-center gap-2.5 border-b bg-[#050505]/70 px-4 py-2.5 text-[14.5px] font-semibold tracking-[0.02em] backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#D6B5FF] hover:bg-[#7800FF]/25 hover:text-[#FFFFFF] hover:shadow-[0_10px_22px_-10px_rgba(120,0,255,0.7)] sm:text-[15px] lg:text-[15.5px] ${
                            isHeroCluster && sIdx < 2
                              ? 'border-[#B66AFF]/75 text-[#F5F2FF]'
                              : 'border-[#302044] text-[#F5F2FF]/95'
                          }`}
                        >
                          <span
                            className="h-1.5 w-1.5 shrink-0 bg-[#B66AFF] transition-transform duration-200"
                            aria-hidden="true"
                          />
                          <span>{skill}</span>
                        </li>
                      ))}
                    </ul>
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
