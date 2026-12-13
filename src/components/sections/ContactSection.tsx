import { motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone, Radio } from 'lucide-react'
import { useRef, useState } from 'react'
import { PORTFOLIO_PROFILE } from '../../data/portfolioData'
import { HoloSurface } from '../common/HoloSurface'
import { GitHubIcon, LinkedInIcon } from '../common/SocialIcons'
import { CINEMATIC_EASE } from '../motion/constants'
import { FadeIn } from '../motion/FadeIn'
import { Magnet } from '../motion/Magnet'

export function ContactSection() {
  const [copied, setCopied] = useState(false)
  const prefersReduced = useReducedMotion()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const isHeadingInView = useInView(headingRef, { once: true, margin: '80px 0px', amount: 0 })

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative scroll-mt-16 overflow-hidden bg-gradient-to-b from-[#050505] via-[#0B0B12] to-[#050505] px-5 pt-6 pb-12 sm:px-8 sm:pt-8 sm:pb-14 lg:px-12 lg:pt-8 lg:pb-14"
    >
      <div className="holo-beam-h mx-auto mb-6 max-w-6xl opacity-80 lg:mb-7" aria-hidden="true" />

      <div
        className="holo-ambient-orb pointer-events-none absolute top-1/3 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full opacity-75"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl" data-ui-interactive="true">
        {/* Top Signal Header & Masked Display Prompt */}
        <div className="mb-7 flex flex-col justify-between gap-5 lg:mb-8 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <FadeIn y={12} duration={0.55} className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#7800FF]" aria-hidden="true" />
              <span className="font-tech text-xs font-medium tracking-[0.16em] uppercase text-[#B66AFF] sm:text-[13px]">
                06 // CONTACT UPLINK
              </span>
            </FadeIn>

            <h2
              ref={headingRef}
              id="contact-heading"
              className="font-display max-w-4xl text-4xl font-semibold text-[#F5F2FF] sm:text-5xl lg:text-[3.25rem]"
            >
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={prefersReduced ? { opacity: 1 } : { y: '105%', opacity: 0 }}
                  animate={
                    prefersReduced || isHeadingInView
                      ? { y: '0%', opacity: 1 }
                      : { y: '105%', opacity: 0 }
                  }
                  transition={{ duration: 0.72, ease: CINEMATIC_EASE }}
                  className="block"
                >
                  Have an Interesting Problem?
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={prefersReduced ? { opacity: 1 } : { y: '105%', opacity: 0 }}
                  animate={
                    prefersReduced || isHeadingInView
                      ? { y: '0%', opacity: 1 }
                      : { y: '105%', opacity: 0 }
                  }
                  transition={{ duration: 0.72, delay: 0.1, ease: CINEMATIC_EASE }}
                  className="block text-[#B66AFF]"
                >
                  Let&apos;s Build Something.
                </motion.span>
              </span>
            </h2>

            <FadeIn delay={0.14} y={18}>
              <p className="max-w-2xl text-[15px] leading-[1.6] text-[#C8C0DA] sm:text-[17px]">
                I&apos;m always interested in discussing AI, machine learning, engineering ideas and
                opportunities to build impactful technology.
              </p>
            </FadeIn>
          </div>

          <FadeIn delay={0.18} y={16} className="max-w-full shrink-0">
            <div className="font-tech inline-flex max-w-full flex-wrap items-center gap-2 border border-[#B66AFF]/45 border-l-2 border-l-[#B66AFF] bg-[#160A28]/85 px-3.5 py-2 text-[11px] font-medium tracking-[0.09em] uppercase text-[#E4D4FF] backdrop-blur-md sm:flex-nowrap sm:gap-2.5 sm:px-4 sm:py-2.5 sm:text-xs sm:tracking-[0.11em]">
              <Radio className="h-4 w-4 shrink-0 text-[#B66AFF]" aria-hidden="true" />
              <span>SIGNAL ACTIVE // {PORTFOLIO_PROFILE.availability}</span>
            </div>
          </FadeIn>
        </div>

        {/* Full-Width Open Holographic Direct Uplink: Email + Phone Side-by-Side */}
        <FadeIn delay={0.1} y={20}>
          <HoloSurface variant="plane" className="p-6 sm:p-7 lg:p-8">
            <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center lg:gap-8">
              {/* Direct Channel: Email */}
              <div className="space-y-4 lg:col-span-7">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="tech-dot h-2 w-2 bg-[#D6B5FF]" aria-hidden="true" />
                    <span className="font-tech text-xs font-medium tracking-[0.15em] uppercase text-[#B66AFF]">
                      EMAIL // ELECTRONIC MAIL
                    </span>
                  </div>

                  <a
                    href={`mailto:${PORTFOLIO_PROFILE.email}?subject=Engineering%20Conversation%20with%20Dhayanithi%20Maran`}
                    className="font-display block break-all text-xl font-bold text-[#F5F2FF] transition-colors hover:text-[#D6B5FF] sm:text-2xl lg:text-3xl"
                  >
                    {PORTFOLIO_PROFILE.email}
                  </a>

                  <p className="max-w-xl text-sm leading-relaxed text-[#C4BCD6] sm:text-[15px]">
                    Available for AI/ML internship discussions, technical collaboration, and software
                    engineering conversations.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Magnet padding={65} strength={4}>
                    <a
                      href={`mailto:${PORTFOLIO_PROFILE.email}?subject=Engineering%20Conversation%20with%20Dhayanithi%20Maran`}
                      className="font-tech inline-flex h-11 items-center gap-2 bg-[#7800FF] px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] transition-all hover:bg-[#B66AFF] hover:text-[#050505] hover:shadow-[0_0_26px_rgba(120,0,255,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Send Email</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </Magnet>

                  <Magnet padding={65} strength={4.5}>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address to clipboard"
                      className="holo-reticle font-tech inline-flex h-11 items-center gap-2 bg-[#050505]/75 px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] backdrop-blur-sm transition-all hover:text-[#D6B5FF] hover:shadow-[0_0_20px_rgba(120,0,255,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-[#D6B5FF]" aria-hidden="true" />
                          <span className="text-[#D6B5FF]">Email Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 text-[#B66AFF]" aria-hidden="true" />
                          <span>Copy Email</span>
                        </>
                      )}
                    </button>
                  </Magnet>

                  <span className="sr-only" aria-live="polite">
                    {copied ? 'Email address copied to clipboard.' : ''}
                  </span>
                </div>
              </div>

              {/* Direct Channel: Phone Number */}
              <div className="space-y-4 border-t border-[#302044]/75 pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:border-[#302044]/75 lg:pt-0 lg:pl-8">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-[#B66AFF]" aria-hidden="true" />
                    <span className="font-tech text-xs font-medium tracking-[0.15em] uppercase text-[#B66AFF]">
                      PHONE // DIRECT LINE
                    </span>
                  </div>

                  <a
                    href={PORTFOLIO_PROFILE.phoneHref}
                    className="font-display block text-xl font-bold text-[#F5F2FF] transition-colors hover:text-[#D6B5FF] sm:text-2xl lg:text-3xl"
                  >
                    {PORTFOLIO_PROFILE.phoneDisplay}
                  </a>

                  <p className="text-sm leading-relaxed text-[#C4BCD6] sm:text-[15px]">
                    Direct phone contact for internship scheduling and engineering discussions.
                  </p>
                </div>

                <div>
                  <Magnet padding={65} strength={4}>
                    <a
                      href={PORTFOLIO_PROFILE.phoneHref}
                      aria-label={`Call ${PORTFOLIO_PROFILE.phoneDisplay}`}
                      className="holo-reticle font-tech inline-flex h-11 items-center gap-2 bg-[#050505]/75 px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] backdrop-blur-sm transition-all hover:text-[#D6B5FF] hover:shadow-[0_0_20px_rgba(120,0,255,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                    >
                      <Phone className="h-4 w-4 text-[#B66AFF]" aria-hidden="true" />
                      <span>Call Phone</span>
                      <ArrowUpRight className="h-4 w-4 text-[#D6B5FF]" aria-hidden="true" />
                    </a>
                  </Magnet>
                </div>
              </div>
            </div>
          </HoloSurface>
        </FadeIn>

        {/* Floating Channel Nodes: Coordinates + Interactive LinkedIn & GitHub Docks */}
        <FadeIn delay={0.14} y={20} className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
          {/* Coordinates / Location Node */}
          <div className="holo-reticle flex flex-col justify-between bg-[#10091B]/35 p-5 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-[#B66AFF]">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span className="font-tech">COORDINATES</span>
            </div>
            <div className="mt-3">
              <p className="font-display text-xl font-bold leading-tight text-[#F5F2FF] first-letter:text-[1.18em] sm:text-2xl">
                {PORTFOLIO_PROFILE.location}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#C4BCD6]">
                Open to remote, hybrid, and on-site AI/ML internship roles.
              </p>
            </div>
            <div className="holo-beam-left mt-4 h-px w-full opacity-60" aria-hidden="true" />
          </div>

          {/* Interactive LinkedIn Channel Dock */}
          {PORTFOLIO_PROFILE.linkedinUrl ? (
            <HoloSurface variant="chamfer" depth className="group">
              <a
                href={PORTFOLIO_PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full flex-col justify-between p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <LinkedInIcon className="h-4.5 w-4.5 text-[#B66AFF]" />
                    <span className="font-tech text-xs font-medium tracking-[0.14em] uppercase text-[#D6B5FF]">
                      LINKEDIN
                    </span>
                  </div>
                  <ArrowUpRight
                    className="h-4.5 w-4.5 text-[#D6B5FF] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-4">
                  <span className="font-display block text-xl font-bold text-[#F5F2FF] transition-colors group-hover:text-[#D6B5FF]">
                    LinkedIn Profile
                  </span>
                  <span className="font-tech mt-1 block truncate text-xs tracking-[0.08em] uppercase text-[#C4BCD6]">
                    /in/dhayanithimaran
                  </span>
                </div>
              </a>
            </HoloSurface>
          ) : null}

          {/* Interactive GitHub Channel Dock */}
          {PORTFOLIO_PROFILE.githubUrl ? (
            <HoloSurface variant="chamfer" depth className="group">
              <a
                href={PORTFOLIO_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full flex-col justify-between p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <GitHubIcon className="h-4.5 w-4.5 text-[#B66AFF]" />
                    <span className="font-tech text-xs font-medium tracking-[0.14em] uppercase text-[#D6B5FF]">
                      GITHUB
                    </span>
                  </div>
                  <ArrowUpRight
                    className="h-4.5 w-4.5 text-[#D6B5FF] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-4">
                  <span className="font-display block text-xl font-bold text-[#F5F2FF] transition-colors group-hover:text-[#D6B5FF]">
                    GitHub Profile
                  </span>
                  <span className="font-tech mt-1 block truncate text-xs tracking-[0.08em] uppercase text-[#C4BCD6]">
                    @dhayanithimaran007-hub
                  </span>
                </div>
              </a>
            </HoloSurface>
          ) : null}
        </FadeIn>
      </div>
    </section>
  )
}
