import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDownRight, ChevronDown, FileText } from 'lucide-react'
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
      className="pointer-events-none relative z-20 mx-auto flex min-h-dvh w-full max-w-[1640px] flex-col justify-between px-4 pt-[4.5rem] pb-4 sm:px-10 sm:pt-20 sm:pb-5 lg:h-dvh lg:px-14 lg:pt-[5.5rem] lg:pb-6"
    >
      {/* Subtle bottom obsidian gradient scrim on mobile/tablet without obscuring centered dragon face */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#050505] via-[#050505]/94 to-transparent lg:hidden"
        aria-hidden="true"
      />

      <motion.div
        style={{ opacity: overlayOpacity, y: overlayY, willChange: 'transform, opacity' }}
        className="relative z-20 flex flex-1 flex-col justify-between"
      >
        {/* Main Hero Three-Zone Architectural Grid: Left ~34% | Open Center ~40% Dragon | Right ~22% */}
        <div className="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,34fr)_minmax(0,38fr)_minmax(0,24fr)] lg:items-center lg:gap-x-[2%]">
          {/* LEFT ZONE — INTRODUCTION */}
          <div className="flex flex-col items-start text-left">
            {/* 1. Prominent Internship Availability Badge with pulsing purple glow */}
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: CINEMATIC_EASE }}
              className="font-tech inline-flex max-w-full items-center gap-2 border border-[#B66AFF]/60 bg-[#170A2B]/90 px-3 py-1.5 text-[10px] font-semibold tracking-[0.07em] uppercase text-[#F5F2FF] shadow-[0_0_24px_rgba(120,0,255,0.34),inset_0_1px_0_rgba(214,181,255,0.22)] backdrop-blur-md sm:gap-2.5 sm:px-4 sm:text-xs sm:tracking-[0.11em]"
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#B66AFF] opacity-75 motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#D6B5FF] shadow-[0_0_8px_#D6B5FF]" />
              </span>
              <span>{PORTFOLIO_PROFILE.availability}</span>
            </motion.div>

            {/* 2. Name & Primary AI/ML Engineer Title */}
            <motion.p
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: CINEMATIC_EASE }}
              className="font-tech mt-3.5 max-w-[440px] text-xs leading-snug tracking-[0.11em] uppercase sm:mt-4 sm:text-[13px] xl:text-sm"
            >
              <span className="font-semibold text-[#F5F2FF]">{PORTFOLIO_PROFILE.name}</span>
              <span className="mx-2 text-[#B66AFF]">//</span>
              <span className="font-semibold text-[#D6B5FF]">{PORTFOLIO_PROFILE.primaryRole}</span>
            </motion.p>

            {/* 3. Main Condensed Display Headline */}
            <h1 className="font-display-condensed mt-3 text-[clamp(2rem,6.8vw,3.1rem)] leading-[0.95] font-extrabold tracking-[-0.03em] text-[#F5F2FF] sm:mt-4 lg:text-[clamp(1.85rem,2.55vw,3rem)]">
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

            {/* 4-7. Desktop description, credibility strip, single tagline & CTAs */}
            <div className="hidden w-full flex-col items-start lg:flex">
              <motion.p
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.36, ease: CINEMATIC_EASE }}
                className="mt-3.5 max-w-[430px] text-[15.5px] leading-[1.58] font-normal text-[#D2CCE2] xl:mt-4 xl:text-base"
              >
                {PORTFOLIO_PROFILE.heroDescription}
              </motion.p>

              {/* Compact Above-the-Fold Credibility Strip */}
              <motion.ul
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.44, ease: CINEMATIC_EASE }}
                aria-label="Professional highlights"
                className="mt-3.5 flex max-w-[440px] flex-wrap items-center gap-x-4 gap-y-1.5 border-l-2 border-[#7800FF] pl-3.5 text-xs font-medium text-[#E8E0F8]"
              >
                {PORTFOLIO_PROFILE.credibilityHighlights.map((item) => (
                  <li key={item} className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#B66AFF]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </motion.ul>

              {/* Single Prominent Tagline Occurrence */}
              <motion.p
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.68, delay: 0.52, ease: CINEMATIC_EASE }}
                className="font-tech mt-3.5 text-xs font-medium tracking-[0.09em] uppercase text-[#C8C0DA] xl:text-[13px]"
              >
                {PORTFOLIO_PROFILE.heroTagline}
              </motion.p>

              {/* Aligned Equal-Height CTAs */}
              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.62, ease: CINEMATIC_EASE }}
                className="pointer-events-auto mt-5 flex flex-wrap items-center gap-3 xl:mt-6"
                data-ui-interactive="true"
              >
                <Magnet padding={70} strength={4}>
                  <button
                    type="button"
                    onClick={() => scrollToSection('projects')}
                    className="font-tech inline-flex h-11 items-center justify-center gap-2 border border-[#7800FF] bg-[#7800FF] px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] transition-all hover:border-[#D6B5FF] hover:bg-[#8B1FFF] hover:shadow-[0_0_24px_rgba(120,0,255,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                  >
                    <span>Explore My Work</span>
                    <ArrowDownRight className="h-4 w-4 text-[#D6B5FF]" aria-hidden="true" />
                  </button>
                </Magnet>

                {PORTFOLIO_PROFILE.resumeUrl ? (
                  <Magnet padding={65} strength={4.2}>
                    <a
                      href={PORTFOLIO_PROFILE.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="holo-reticle font-tech inline-flex h-11 items-center justify-center gap-2 border border-[#B66AFF]/45 bg-[#160A28]/85 px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] backdrop-blur-md transition-all hover:border-[#D6B5FF] hover:text-[#D6B5FF] hover:shadow-[0_0_20px_rgba(182,106,255,0.38)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#D6B5FF]" aria-hidden="true" />
                      <span>View Resume</span>
                    </a>
                  </Magnet>
                ) : null}

                <Magnet padding={70} strength={4.5}>
                  <button
                    type="button"
                    onClick={() => scrollToSection('contact')}
                    className="holo-reticle font-tech inline-flex h-11 items-center justify-center gap-2 bg-[#10091B]/80 px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] backdrop-blur-md transition-all hover:bg-[#10091B] hover:text-[#D6B5FF] hover:shadow-[0_0_20px_rgba(120,0,255,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                  >
                    <span>Let&apos;s Connect</span>
                  </button>
                </Magnet>

                <SocialIconLinks size="md" useMagnet />
              </motion.div>
            </div>
          </div>

          {/* CENTER ZONE — Interactive 3D Dragon Viewport Corridor (~38%) */}
          <div className="min-h-[200px] sm:min-h-[290px] lg:min-h-0" aria-hidden="true" />

          {/* RIGHT ZONE — CORE FOCUS PILLARS (~24%) */}
          <TechnicalLabels hoverLabelRef={hoverLabelRef} />

          {/* Mobile & Tablet Stacked Introduction Continuation + Focus Pillars below Dragon */}
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.48, ease: CINEMATIC_EASE }}
            className="mt-auto space-y-4 pb-2 lg:hidden"
          >
            <p className="max-w-[440px] text-[15px] leading-[1.6] text-[#D2CCE2]">
              {PORTFOLIO_PROFILE.heroDescription}
            </p>

            <ul
              aria-label="Professional highlights"
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-l-2 border-[#7800FF] pl-3 text-xs font-medium text-[#E8E0F8]"
            >
              {PORTFOLIO_PROFILE.credibilityHighlights.map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B66AFF]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <p className="font-tech text-xs font-medium tracking-[0.09em] uppercase text-[#C8C0DA]">
              {PORTFOLIO_PROFILE.heroTagline}
            </p>

            {/* Core Focus Pillars arranged cleanly for Tablet & Mobile */}
            <div className="grid max-w-lg grid-cols-1 gap-2.5 border-l-2 border-[#302044] pl-3.5 sm:grid-cols-2 sm:gap-x-6">
              {HERO_INDICATORS.map((item) => (
                <div
                  key={item.label}
                  className="font-tech flex items-center justify-between gap-3 text-xs font-medium tracking-[0.09em] uppercase"
                >
                  <span className="text-[#F5F2FF]/92">{item.label}</span>
                  <span className="font-bold text-[#B66AFF]">{item.code}</span>
                </div>
              ))}
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2.5 pt-1 sm:gap-3" data-ui-interactive="true">
              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="font-tech inline-flex h-11 items-center justify-center gap-2 border border-[#7800FF] bg-[#7800FF] px-4 text-xs font-semibold tracking-[0.11em] uppercase text-[#F5F2FF] transition-all hover:border-[#B66AFF] hover:shadow-[0_0_20px_rgba(120,0,255,0.35)] sm:px-5 sm:tracking-[0.12em]"
              >
                <span>Explore My Work</span>
                <ArrowDownRight className="h-4 w-4 text-[#D6B5FF]" aria-hidden="true" />
              </button>

              {PORTFOLIO_PROFILE.resumeUrl ? (
                <a
                  href={PORTFOLIO_PROFILE.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="holo-reticle font-tech inline-flex h-11 items-center justify-center gap-2 border border-[#B66AFF]/45 bg-[#160A28]/85 px-4 text-xs font-semibold tracking-[0.11em] uppercase text-[#F5F2FF] backdrop-blur-md transition-all hover:border-[#D6B5FF] hover:text-[#D6B5FF] sm:px-5 sm:tracking-[0.12em]"
                >
                  <FileText className="h-3.5 w-3.5 text-[#D6B5FF]" aria-hidden="true" />
                  <span>View Resume</span>
                </a>
              ) : null}

              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="holo-reticle font-tech inline-flex h-11 items-center justify-center bg-[#10091B]/80 px-4 text-xs font-semibold tracking-[0.11em] uppercase text-[#F5F2FF] backdrop-blur-md transition-all hover:bg-[#10091B] hover:text-[#D6B5FF] sm:px-5 sm:tracking-[0.12em]"
              >
                Let&apos;s Connect
              </button>
              <SocialIconLinks size="md" />
            </div>
          </motion.div>
        </div>

        {/* BOTTOM INFORMATION BAR — Clean Three-Column Metadata & Scroll Indicator */}
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.72, ease: CINEMATIC_EASE }}
          className="mt-4 grid grid-cols-1 items-center gap-2.5 border-t border-[#302044] py-3 sm:grid-cols-3 sm:gap-4 lg:mt-5 lg:py-3.5"
        >
          <span className="font-tech justify-self-start text-left text-xs font-medium tracking-[0.11em] uppercase text-[#C4BCD6]">
            {PORTFOLIO_PROFILE.location} // B.E. CSE (2025–2029)
          </span>

          <button
            type="button"
            onClick={() => scrollToSection('about')}
            data-ui-interactive="true"
            className="font-tech pointer-events-auto group flex items-center justify-self-start gap-2 text-xs font-medium tracking-[0.14em] uppercase text-[#F5F2FF] transition-colors hover:text-[#D6B5FF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B66AFF] sm:justify-self-center sm:text-center"
            aria-label="Scroll down to About section"
          >
            <span>SCROLL TO EXPLORE</span>
            <ChevronDown
              className="h-4 w-4 text-[#B66AFF] transition-transform duration-300 group-hover:translate-y-0.5"
              aria-hidden="true"
            />
          </button>

          <span className="font-tech hidden justify-self-end text-right text-xs font-medium tracking-[0.11em] uppercase text-[#C4BCD6] sm:inline">
            BICS GLOBAL // AI/ML INTERN
          </span>
        </motion.div>
      </motion.div>
    </section>
  )
}
