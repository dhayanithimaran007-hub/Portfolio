import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDownRight, Cpu, GraduationCap, MapPin, Sparkles } from 'lucide-react'
import { useRef } from 'react'
import { ABOUT_COPY, PORTFOLIO_PROFILE } from '../../data/portfolioData'
import { HoloSurface } from '../common/HoloSurface'
import { AnimatedText } from '../motion/AnimatedText'
import { FadeIn } from '../motion/FadeIn'
import { Magnet } from '../motion/Magnet'

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const orbY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [50, -50])
  const offsetPanelY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [26, -28])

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
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT ASYMMETRIC COLUMN — Oversized Identity + Layered Holographic Telemetry */}
          <div className="space-y-8 lg:col-span-5">
            <FadeIn delay={0} y={28} duration={0.75} className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#B66AFF]" aria-hidden="true" />
                <span className="font-tech text-[10px] tracking-[0.26em] uppercase text-[#B66AFF]">
                  01 // ABOUT ME
                </span>
              </div>

              <h2
                id="about-heading"
                className="font-display portfolio-heading-gradient text-[clamp(2.85rem,7.2vw,5.2rem)] font-bold uppercase leading-[0.94] tracking-tight"
              >
                {ABOUT_COPY.heading}
              </h2>
            </FadeIn>

            {/* Primary Layered Glass Holographic Telemetry Surface (open bottom gradient fade, reticle ticks) */}
            <FadeIn delay={0.12} y={24}>
              <HoloSurface variant="plane" depth className="p-6 sm:p-7">
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-tech inline-flex items-center gap-2 text-[9px] tracking-[0.22em] uppercase text-[#D6B5FF]">
                      <Sparkles className="h-3.5 w-3.5 text-[#B66AFF]" aria-hidden="true" />
                      <span>ACTIVE PROFILE TELEMETRY</span>
                    </span>
                    <span className="tech-dot h-1.5 w-1.5 bg-[#D6B5FF]" aria-hidden="true" />
                  </div>

                  <div className="space-y-4 border-l border-[#7800FF]/45 pl-4">
                    <div>
                      <span className="font-tech flex items-center gap-1.5 text-[9px] tracking-[0.2em] uppercase text-[#9993A8]">
                        <GraduationCap className="h-3 w-3 text-[#B66AFF]" aria-hidden="true" />
                        INSTITUTION
                      </span>
                      <p className="mt-1 text-sm font-semibold text-[#F5F2FF]">
                        {ABOUT_COPY.institution}
                      </p>
                      <p className="mt-0.5 text-xs text-[#9993A8]">{ABOUT_COPY.academicStatus}</p>
                    </div>

                    <div className="holo-beam-left h-px w-full opacity-50" aria-hidden="true" />

                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <div>
                        <span className="font-tech block text-[9px] tracking-[0.2em] uppercase text-[#9993A8]">
                          ACADEMIC STANDING
                        </span>
                        <span className="font-display mt-0.5 block text-2xl font-bold text-[#D6B5FF]">
                          {ABOUT_COPY.currentCgpa}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="font-tech flex items-center justify-end gap-1.5 text-[9px] tracking-[0.2em] uppercase text-[#9993A8]">
                          <MapPin className="h-3 w-3 text-[#B66AFF]" aria-hidden="true" />
                          BASE
                        </span>
                        <span className="font-tech mt-1 block text-xs tracking-[0.14em] uppercase text-[#F5F2FF]">
                          {PORTFOLIO_PROFILE.location}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </HoloSurface>

              {/* Overlapping Chamfered Floating Satellite Pill (depth-layered offset) */}
              <motion.div
                style={{ y: offsetPanelY, willChange: 'transform' }}
                className="relative z-20 -mt-3 ml-auto max-w-[320px] sm:mr-3"
              >
                <HoloSurface variant="chamfer" className="px-5 py-3.5 shadow-[0_20px_44px_-12px_rgba(120,0,255,0.42)]">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-tech flex items-center gap-2 text-[9px] tracking-[0.2em] uppercase text-[#B66AFF]">
                        <Cpu className="h-3.5 w-3.5 text-[#D6B5FF]" aria-hidden="true" />
                        <span>AGENT ARCHITECTURE</span>
                      </div>
                      <p className="font-tech mt-1 text-[10px] tracking-[0.14em] uppercase text-[#F5F2FF]/90">
                        LangGraph &bull; Ollama &bull; LLMs
                      </p>
                    </div>
                    <span className="font-tech border-l border-[#302044] pl-3 text-right text-[9px] tracking-[0.16em] uppercase text-[#D6B5FF]">
                      BICS Global
                      <span className="block text-[#9993A8]">AI/ML Intern</span>
                    </span>
                  </div>
                </HoloSurface>
              </motion.div>
            </FadeIn>
          </div>

          {/* RIGHT EDITORIAL COLUMN — Open Narrative Statement & Floating Focus Bar */}
          <div className="flex flex-col justify-between space-y-7 lg:col-span-7 lg:pt-8">
            <FadeIn delay={0.08} y={18} className="space-y-6">
              <div className="font-tech flex items-center gap-2.5 text-[10px] tracking-[0.24em] uppercase text-[#9993A8]">
                <span className="h-1.5 w-1.5 bg-[#7800FF]" aria-hidden="true" />
                <span>ENGINEERING PHILOSOPHY &amp; RESEARCH ORIENTATION</span>
              </div>

              <AnimatedText
                text={ABOUT_COPY.revealParagraph}
                className="text-left text-[clamp(1.2rem,2.35vw,1.8rem)] leading-[1.48] font-medium text-[#F5F2FF]"
              />
            </FadeIn>

            {/* Open Illuminated Separator & Focus Line */}
            <FadeIn delay={0.14} y={20} className="space-y-5">
              <div className="holo-beam-left h-px w-full" aria-hidden="true" />

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="font-tech block text-[9px] tracking-[0.22em] uppercase text-[#B66AFF]">
                    CORE RESEARCH &amp; BUILD FOCUS
                  </span>
                  <p className="mt-1 text-sm font-medium text-[#D6B5FF] sm:text-base">
                    {ABOUT_COPY.focusAreas}
                  </p>
                </div>

                <span className="font-tech shrink-0 text-[10px] tracking-[0.18em] uppercase text-[#9993A8]">
                  B.E. CSE // 2025–2029
                </span>
              </div>

              <div className="holo-beam-left h-px w-full opacity-55" aria-hidden="true" />
            </FadeIn>

            <FadeIn delay={0.18} y={22} className="flex flex-wrap items-center gap-4 pt-2" data-ui-interactive="true">
              <Magnet padding={70} strength={4}>
                <button
                  type="button"
                  onClick={() => scrollTo('projects')}
                  className="font-tech inline-flex h-11 items-center gap-2 border border-[#7800FF] bg-[#7800FF] px-6 text-[10px] font-medium tracking-[0.22em] uppercase text-[#F5F2FF] transition-all hover:border-[#B66AFF] hover:bg-[#7800FF]/90 hover:shadow-[0_0_24px_rgba(120,0,255,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                >
                  <span>View Engineering Projects</span>
                  <ArrowDownRight className="h-3.5 w-3.5 text-[#D6B5FF]" aria-hidden="true" />
                </button>
              </Magnet>

              <Magnet padding={70} strength={4.5}>
                <button
                  type="button"
                  onClick={() => scrollTo('contact')}
                  className="holo-reticle font-tech inline-flex h-11 items-center gap-2 bg-[#10091B]/65 px-6 text-[10px] tracking-[0.22em] uppercase text-[#F5F2FF] backdrop-blur-md transition-all hover:bg-[#10091B] hover:text-[#D6B5FF] hover:shadow-[0_0_20px_rgba(120,0,255,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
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
