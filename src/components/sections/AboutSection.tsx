import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDownRight, Cpu, GraduationCap, MapPin, Sparkles } from 'lucide-react'
import { useRef } from 'react'
import { ABOUT_COPY, PORTFOLIO_PROFILE } from '../../data/portfolioData'
import { HoloSurface } from '../common/HoloSurface'
import { ResilientImage } from '../common/ResilientImage'
import { AnimatedText } from '../motion/AnimatedText'
import { FadeIn } from '../motion/FadeIn'
import { Magnet } from '../motion/Magnet'

const ABOUT_INTERESTS = [
  'Artificial Intelligence',
  'Machine Learning',
  'Generative AI',
  'Multi-Agent Systems',
]

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const orbY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [50, -50])
  const offsetPanelY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [20, -22])

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-hidden bg-[#050505] px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20"
    >
      {/* Top ambient laser beam separator */}
      <div className="holo-beam-h mx-auto max-w-6xl opacity-75" aria-hidden="true" />

      {/* Parallax ambient purple aura */}
      <motion.div
        style={{ y: orbY, willChange: 'transform' }}
        className="holo-ambient-orb pointer-events-none absolute -top-20 -left-24 h-[460px] w-[460px] rounded-full"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl pt-8 lg:pt-10">
        {/* Section Eyebrow & Display Title */}
        <FadeIn delay={0} y={24} duration={0.7} className="mb-8 space-y-3 lg:mb-10">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#B66AFF]" aria-hidden="true" />
            <span className="font-tech text-xs font-medium tracking-[0.16em] uppercase text-[#B66AFF] sm:text-[13px]">
              01 // ABOUT ME
            </span>
          </div>

          <h2
            id="about-heading"
            className="font-display portfolio-heading-gradient text-[clamp(2.5rem,6.5vw,4.6rem)] font-bold uppercase leading-[0.94] tracking-tight"
          >
            {ABOUT_COPY.heading}
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT COLUMN — Futuristic Holographic Studio Portrait Stage */}
          <div className="lg:col-span-5">
            <FadeIn delay={0.08} y={24} className="relative mx-auto max-w-[400px] lg:max-w-none">
              <HoloSurface variant="chamfer" depth className="group p-2 sm:p-2.5">
                <div className="relative aspect-[732/1024] w-full overflow-hidden bg-[#0B0B12]">
                  {/* Original Unaltered Portrait Photograph (Natural 732x1024 Proportions) */}
                  <ResilientImage
                    src={ABOUT_COPY.portraitImage}
                    alt={`${PORTFOLIO_PROFILE.name} — ${PORTFOLIO_PROFILE.roleLine}`}
                    fallbackLabel={`${PORTFOLIO_PROFILE.name} portrait`}
                    width={732}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />

                  {/* Subtle obsidian & purple peripheral studio framing (keeps face naturally clear) */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse 84% 78% at 50% 42%, transparent 56%, rgba(120, 0, 255, 0.16) 82%, rgba(5, 5, 5, 0.72) 100%)',
                    }}
                    aria-hidden="true"
                  />

                  {/* Top obsidian fade for crisp HUD label readability */}
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#050505]/78 via-[#050505]/30 to-transparent"
                    aria-hidden="true"
                  />

                  {/* Architectural corner reticle framing lines */}
                  <span
                    className="pointer-events-none absolute top-3.5 left-3.5 h-5 w-5 border-t border-l border-[#D6B5FF]/75"
                    aria-hidden="true"
                  />
                  <span
                    className="pointer-events-none absolute top-3.5 right-3.5 h-5 w-5 border-t border-r border-[#B66AFF]/75"
                    aria-hidden="true"
                  />

                  {/* Top studio telemetry label */}
                  <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2">
                    <span className="font-tech inline-flex items-center gap-1.5 bg-[#050505]/80 px-3 py-1 text-[11px] font-medium tracking-[0.12em] uppercase text-[#D6B5FF] backdrop-blur-sm">
                      <Sparkles className="h-3.5 w-3.5 text-[#B66AFF]" aria-hidden="true" />
                      ENGINEER PROFILE
                    </span>
                    <span className="tech-dot h-2 w-2 bg-[#D6B5FF]" aria-hidden="true" />
                  </div>

                  {/* Smooth bottom gradient vignette melting portrait base into dark obsidian canvas */}
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050505] via-[#050505]/80 to-transparent"
                    aria-hidden="true"
                  />

                  {/* Bottom illuminated baseline identity label */}
                  <div className="pointer-events-none absolute inset-x-5 bottom-4 z-20 flex items-end justify-between gap-3">
                    <div className="border-l-2 border-[#B66AFF] pl-3">
                      <span className="font-display block text-lg font-bold tracking-tight text-[#F5F2FF]">
                        {PORTFOLIO_PROFILE.name}
                      </span>
                      <span className="font-tech block text-[11px] font-medium tracking-[0.12em] uppercase text-[#D6B5FF]">
                        B.E. CSE &bull; 2025–2029
                      </span>
                    </div>
                  </div>
                </div>
              </HoloSurface>

              {/* Overlapping Chamfered Floating Satellite Pill (depth-layered offset) */}
              <motion.div
                style={{ y: offsetPanelY, willChange: 'transform' }}
                className="relative z-30 -mt-5 ml-auto max-w-[330px] sm:mr-2"
              >
                <HoloSurface
                  variant="chamfer"
                  className="px-4 py-3 shadow-[0_20px_44px_-12px_rgba(120,0,255,0.45)]"
                >
                  <div className="flex items-center justify-between gap-3.5">
                    <div>
                      <div className="font-tech flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#B66AFF]">
                        <Cpu className="h-3.5 w-3.5 text-[#D6B5FF]" aria-hidden="true" />
                        <span>AGENT SYSTEMS</span>
                      </div>
                      <p className="font-tech mt-0.5 text-xs font-medium tracking-[0.08em] uppercase text-[#F5F2FF]">
                        LangGraph &bull; Ollama &bull; LLMs
                      </p>
                    </div>
                    <span className="font-tech border-l border-[#302044] pl-3 text-right text-[11px] font-medium tracking-[0.1em] uppercase text-[#D6B5FF]">
                      BICS Global
                      <span className="block text-[#C4BCD6]">AI/ML Intern</span>
                    </span>
                  </div>
                </HoloSurface>
              </motion.div>
            </FadeIn>
          </div>

          {/* RIGHT COLUMN — Introduction, Professional Identity, Academic Standing & Actions */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
            {/* Explicit Structured Identity & Specialization */}
            <FadeIn delay={0.1} y={18} className="space-y-3 border-l-2 border-[#7800FF] pl-4 sm:pl-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-tech text-xs font-medium tracking-[0.14em] uppercase text-[#B66AFF]">
                  IDENTITY // AI &amp; SOFTWARE ENGINEER
                </span>
              </div>

              <div>
                <h3 className="font-display text-2xl font-bold text-[#F5F2FF] sm:text-3xl">
                  {PORTFOLIO_PROFILE.name}
                </h3>
                <p className="mt-1 text-base font-medium text-[#D6B5FF]">
                  Computer Science Engineering Student
                </p>
                <p className="font-tech mt-1 text-xs font-medium tracking-[0.11em] uppercase text-[#C4BCD6]">
                  AI/ML Engineer <span className="mx-1.5 text-[#7800FF]">|</span> Full-Stack Developer
                </p>
              </div>

              {/* Domain Interest Tags */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                {ABOUT_INTERESTS.map((topic) => (
                  <span
                    key={topic}
                    className="font-tech inline-flex items-center gap-2 border-b border-[#7800FF]/55 bg-[#10091B]/75 px-3 py-1.5 text-xs font-medium tracking-[0.08em] uppercase text-[#E4D4FF]"
                  >
                    <span className="h-1.5 w-1.5 bg-[#B66AFF]" aria-hidden="true" />
                    {topic}
                  </span>
                ))}
              </div>
            </FadeIn>

            {/* Scroll-Driven Narrative Statement */}
            <FadeIn delay={0.14} y={18} className="space-y-3">
              <AnimatedText
                text={ABOUT_COPY.revealParagraph}
                className="text-left text-[clamp(1.1rem,2.05vw,1.52rem)] leading-[1.52] font-medium text-[#F5F2FF]"
              />
            </FadeIn>

            {/* Open Holographic Telemetry Strip (Institution, CGPA, Base) */}
            <FadeIn delay={0.18} y={18} className="space-y-4">
              <div className="holo-beam-left h-px w-full" aria-hidden="true" />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-4">
                <div>
                  <span className="font-tech flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#C4BCD6]">
                    <GraduationCap className="h-3.5 w-3.5 text-[#B66AFF]" aria-hidden="true" />
                    INSTITUTION
                  </span>
                  <p className="mt-1 text-[15px] font-semibold text-[#F5F2FF]">
                    {ABOUT_COPY.institution}
                  </p>
                </div>

                <div>
                  <span className="font-tech block text-[11px] font-medium tracking-[0.12em] uppercase text-[#C4BCD6]">
                    ACADEMIC STANDING
                  </span>
                  <span className="font-display mt-0.5 block text-xl font-bold text-[#D6B5FF] sm:text-2xl">
                    {ABOUT_COPY.currentCgpa}
                  </span>
                </div>

                <div>
                  <span className="font-tech flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#C4BCD6]">
                    <MapPin className="h-3.5 w-3.5 text-[#B66AFF]" aria-hidden="true" />
                    BASE LOCATION
                  </span>
                  <span className="font-tech mt-1.5 block text-sm font-medium tracking-[0.08em] uppercase text-[#F5F2FF]">
                    {PORTFOLIO_PROFILE.location}
                  </span>
                </div>
              </div>

              <div className="holo-beam-left h-px w-full opacity-55" aria-hidden="true" />
            </FadeIn>

            {/* Interactive Action Buttons */}
            <FadeIn delay={0.2} y={20} className="flex flex-wrap items-center gap-4 pt-1" data-ui-interactive="true">
              <Magnet padding={70} strength={4}>
                <button
                  type="button"
                  onClick={() => scrollTo('projects')}
                  className="font-tech inline-flex h-11 items-center gap-2 border border-[#7800FF] bg-[#7800FF] px-6 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] transition-all hover:border-[#B66AFF] hover:bg-[#7800FF]/90 hover:shadow-[0_0_24px_rgba(120,0,255,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                >
                  <span>View Engineering Projects</span>
                  <ArrowDownRight className="h-4 w-4 text-[#D6B5FF]" aria-hidden="true" />
                </button>
              </Magnet>

              <Magnet padding={70} strength={4.5}>
                <button
                  type="button"
                  onClick={() => scrollTo('contact')}
                  className="holo-reticle font-tech inline-flex h-11 items-center gap-2 bg-[#10091B]/75 px-6 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] backdrop-blur-md transition-all hover:bg-[#10091B] hover:text-[#D6B5FF] hover:shadow-[0_0_20px_rgba(120,0,255,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                >
                  <span>Let&apos;s Connect</span>
                </button>
              </Magnet>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  )
}
