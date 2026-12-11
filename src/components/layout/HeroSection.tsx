import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDownRight, ChevronDown } from 'lucide-react'
import { useRef } from 'react'
import { HERO_INDICATORS, PORTFOLIO_PROFILE } from '../../data/portfolioData'
import { SocialIconLinks } from '../common/SocialIcons'
import { CINEMATIC_EASE } from '../motion/constants'
import { Magnet } from '../motion/Magnet'
import { TechnicalLabels } from './TechnicalLabels'

interface HeroSectionProps {
  hoverLabelRef?: React.RefObject<HTMLSpanElement | null>
}

export function HeroSection({ hoverLabelRef }: HeroSectionProps) {
  const heroContainerRef = useRef<HTMLElement>(null)
  const prefersReduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: heroContainerRef,
    offset: ['start start', 'end start'],
  })

  const overlayOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.08])
  const overlayY = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : -40])

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId)
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <section
      ref={heroContainerRef}
      id="hero"
      aria-label="Hero introduction"
      className="pointer-events-none relative z-20 mx-auto flex min-h-dvh w-full max-w-[1640px] flex-col justify-between px-6 pt-[4.75rem] pb-4 sm:px-10 sm:pt-20 sm:pb-5 lg:h-dvh lg:px-14 lg:pt-24 lg:pb-6"
    >
      {/* Subtle bottom obsidian gradient scrim on mobile/tablet without obscuring centered dragon face */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#050505] via-[#050505]/92 to-transparent lg:hidden"
        aria-hidden="true"
      />

      <motion.div
        style={{ opacity: overlayOpacity, y: overlayY, willChange: 'transform, opacity' }}
        className="relative z-20 flex flex-1 flex-col justify-between"
      >
        {/* Main Hero Three-Zone Architectural Grid: Left ~32% | Open Center ~40% Dragon | Right ~22% */}
        <div className="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,32fr)_minmax(0,40fr)_minmax(0,22fr)] lg:items-center lg:gap-x-[3%]">
          {/* LEFT ZONE — INTRODUCTION */}
          <div className="flex flex-col items-start text-left">
            {/* 1. Availability badge */}
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: CINEMATIC_EASE }}
              className="holo-reticle font-tech inline-flex items-center gap-2 bg-[#10091B]/75 px-3.5 py-1.5 text-[9px] tracking-[0.2em] uppercase text-[#F5F2FF] backdrop-blur-md"
            >
              <span className="tech-dot h-1.5 w-1.5 shrink-0 bg-[#D6B5FF]" aria-hidden="true" />
              <span>{PORTFOLIO_PROFILE.availability}</span>
            </motion.div>

            {/* 2. Name and professional identity (Badge -> Identity: responsive 16px..24px) */}
            <motion.p
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: CINEMATIC_EASE }}
              className="font-tech mt-4 max-w-[390px] text-[10px] leading-[1.6] tracking-[0.18em] uppercase text-[#9993A8] sm:mt-5 xl:mt-6 xl:text-[11px]"
            >
              <span className="text-[#F5F2FF]">{PORTFOLIO_PROFILE.name}</span>
              <span className="mx-2 text-[#7800FF]">//</span>
              <span className="hidden sm:inline">{PORTFOLIO_PROFILE.roleLine}</span>
              <span className="sm:hidden">CS &bull; AI/ML ENGINEER</span>
            </motion.p>

            {/* 3. Main condensed headline (Identity -> Heading: responsive 14px..18px) */}
            <h1 className="font-display-condensed mt-3.5 text-[clamp(1.85rem,6.8vw,2.95rem)] leading-[0.95] font-extrabold tracking-[-0.03em] text-[#F5F2FF] sm:mt-[18px] lg:text-[clamp(1.65rem,2.35vw,2.85rem)]">
              <span className="block overflow-hidden pb-0.5">
                <motion.span
                  initial={prefersReduced ? { opacity: 1 } : { y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.78, delay: 0.18, ease: CINEMATIC_EASE }}
                  className="block lg:whitespace-nowrap"
                >
                  {PORTFOLIO_PROFILE.heroHeadlineLine1}
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={prefersReduced ? { opacity: 1 } : { y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.78, delay: 0.28, ease: CINEMATIC_EASE }}
                  className="block text-[#B66AFF] lg:whitespace-nowrap"
                >
                  {PORTFOLIO_PROFILE.heroHeadlineLine2}
                </motion.span>
              </span>
            </h1>

            {/* 4-6. Desktop description, tagline, and aligned equal-height CTAs */}
            <div className="hidden w-full flex-col items-start lg:flex">
              {/* Heading -> Description: 20px */}
              <motion.p
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.38, ease: CINEMATIC_EASE }}
                className="mt-4 max-w-[390px] text-[15px] leading-[1.6] font-normal text-[#9993A8] xl:mt-5 xl:text-[15.5px]"
              >
                {PORTFOLIO_PROFILE.heroDescription}
              </motion.p>

              {/* Description -> Tagline: 20px */}
              <motion.p
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.48, ease: CINEMATIC_EASE }}
                className="font-tech mt-4 border-l-2 border-[#7800FF] pl-3 text-[10px] tracking-[0.16em] uppercase text-[#F5F2FF]/88 xl:mt-5"
              >
                {PORTFOLIO_PROFILE.heroTagline}
              </motion.p>

              {/* Tagline -> Buttons: 24px | Equal-height buttons with 14px horizontal gap */}
              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.65, ease: CINEMATIC_EASE }}
                className="pointer-events-auto mt-5 flex flex-wrap items-center gap-[14px] xl:mt-6"
                data-ui-interactive="true"
              >
                <Magnet padding={70} strength={4}>
                  <button
                    type="button"
                    onClick={() => scrollToSection('projects')}
                    className="font-tech inline-flex h-11 items-center justify-center gap-2 border border-[#7800FF] bg-[#7800FF] px-6 text-[10px] font-medium tracking-[0.2em] uppercase text-[#F5F2FF] transition-all hover:border-[#B66AFF] hover:bg-[#7800FF]/90 hover:shadow-[0_0_24px_rgba(120,0,255,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                  >
                    <span>Explore My Work</span>
                    <ArrowDownRight className="h-3.5 w-3.5 text-[#D6B5FF]" aria-hidden="true" />
                  </button>
                </Magnet>

                <Magnet padding={70} strength={4.5}>
                  <button
                    type="button"
                    onClick={() => scrollToSection('contact')}
                    className="holo-reticle font-tech inline-flex h-11 items-center justify-center gap-2 bg-[#10091B]/75 px-6 text-[10px] font-medium tracking-[0.2em] uppercase text-[#F5F2FF] backdrop-blur-md transition-all hover:bg-[#10091B] hover:text-[#D6B5FF] hover:shadow-[0_0_20px_rgba(120,0,255,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                  >
                    <span>Let&apos;s Connect</span>
                  </button>
                </Magnet>

                <SocialIconLinks size="md" useMagnet />
              </motion.div>
            </div>
          </div>

          {/* CENTER ZONE — Interactive 3D Dragon Viewport Corridor (~40%) */}
          <div className="min-h-[220px] sm:min-h-[310px] lg:min-h-0" aria-hidden="true" />

          {/* RIGHT ZONE — CORE FOCUS PILLARS (~22%) */}
          <TechnicalLabels hoverLabelRef={hoverLabelRef} />

          {/* Mobile & Tablet Stacked Introduction Continuation + Focus Pillars below Dragon */}
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.52, ease: CINEMATIC_EASE }}
            className="mt-auto space-y-4 pb-2 lg:hidden"
          >
            <p className="max-w-[390px] text-[15px] leading-[1.6] text-[#9993A8]">
              {PORTFOLIO_PROFILE.heroDescription}
            </p>

            {/* Core Focus Pillars arranged cleanly for Tablet & Mobile */}
            <div className="grid max-w-md grid-cols-1 gap-2 border-l-2 border-[#302044] pl-3 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-2">
              {HERO_INDICATORS.map((item) => (
                <div
                  key={item.label}
                  className="font-tech flex items-center justify-between gap-3 text-[10px] tracking-[0.16em] uppercase"
                >
                  <span className="text-[#F5F2FF]/88">{item.label}</span>
                  <span className="font-semibold text-[#B66AFF]">{item.code}</span>
                </div>
              ))}
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-[14px] pt-1" data-ui-interactive="true">
              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="font-tech inline-flex h-11 items-center justify-center gap-2 border border-[#7800FF] bg-[#7800FF] px-5 text-[10px] font-medium tracking-[0.18em] uppercase text-[#F5F2FF] transition-all hover:border-[#B66AFF] hover:shadow-[0_0_20px_rgba(120,0,255,0.35)]"
              >
                <span>Explore My Work</span>
                <ArrowDownRight className="h-3.5 w-3.5 text-[#D6B5FF]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="holo-reticle font-tech inline-flex h-11 items-center justify-center bg-[#10091B]/75 px-5 text-[10px] font-medium tracking-[0.18em] uppercase text-[#F5F2FF] backdrop-blur-md transition-all hover:bg-[#10091B] hover:text-[#D6B5FF]"
              >
                Let&apos;s Connect
              </button>
              <SocialIconLinks size="md" />
            </div>
          </motion.div>
        </div>

        {/* BOTTOM INFORMATION BAR — True Three-Column Grid Layout */}
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.8, ease: CINEMATIC_EASE }}
          className="mt-4 grid grid-cols-1 items-center gap-2.5 border-t border-[#302044] py-3.5 sm:grid-cols-3 sm:gap-4 lg:mt-6 lg:py-4"
        >
          <span className="font-tech justify-self-start text-left text-[9px] tracking-[0.18em] uppercase text-[#9993A8] sm:text-[10px]">
            {PORTFOLIO_PROFILE.location} // B.E. CSE (2025–2029)
          </span>

          <button
            type="button"
            onClick={() => scrollToSection('about')}
            data-ui-interactive="true"
            className="font-tech pointer-events-auto group flex items-center justify-self-start gap-2 text-[9px] tracking-[0.24em] uppercase text-[#F5F2FF]/85 transition-colors hover:text-[#B66AFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B66AFF] sm:justify-self-center sm:text-center sm:text-[10px]"
            aria-label="Scroll down to About section"
          >
            <span>SCROLL TO EXPLORE</span>
            <ChevronDown
              className="h-3.5 w-3.5 text-[#B66AFF] transition-transform duration-300 group-hover:translate-y-0.5"
              aria-hidden="true"
            />
          </button>

          <span className="font-tech hidden justify-self-end text-right text-[9px] tracking-[0.18em] uppercase text-[#9993A8] sm:inline lg:text-[10px]">
            {PORTFOLIO_PROFILE.heroTagline}
          </span>
        </motion.div>
      </motion.div>
    </section>
  )
}
