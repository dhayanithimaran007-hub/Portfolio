import { ArrowUp } from 'lucide-react'
import { NAV_ITEMS, PORTFOLIO_PROFILE } from '../../data/portfolioData'
import { SocialIconLinks } from '../common/SocialIcons'
import { Magnet } from '../motion/Magnet'

export function Footer() {
  const scrollToTop = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
  }

  return (
    <footer
      data-ui-interactive="true"
      className="relative overflow-hidden bg-gradient-to-b from-[#050505] via-[#0B0B12] to-[#050505] px-5 pt-0 pb-10 sm:px-8 lg:px-12"
    >
      {/* Illuminated Top Horizon Beam */}
      <div className="holo-beam-h mx-auto max-w-6xl opacity-85" aria-hidden="true" />

      <div
        className="holo-ambient-orb pointer-events-none absolute -bottom-24 left-1/2 h-[320px] w-[520px] -translate-x-1/2 rounded-full opacity-75"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl pt-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="space-y-2 border-l-2 border-[#7800FF] pl-4">
            <div className="flex items-center gap-2.5">
              <span className="tech-dot h-2 w-2 bg-[#B66AFF]" aria-hidden="true" />
              <span className="font-tech text-[13px] font-semibold tracking-[0.15em] uppercase text-[#F5F2FF]">
                {PORTFOLIO_PROFILE.brand}
              </span>
            </div>
            <p className="font-tech text-xs tracking-[0.12em] uppercase text-[#C4BCD6]">
              {PORTFOLIO_PROFILE.name} &mdash; {PORTFOLIO_PROFILE.location}
            </p>
          </div>

          <nav aria-label="Footer quick navigation" className="flex flex-wrap gap-x-6 gap-y-3">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="font-tech relative py-1 text-xs font-medium tracking-[0.13em] uppercase text-[#C4BCD6] transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-[#B66AFF] after:transition-transform after:duration-300 hover:text-[#F5F2FF] hover:after:scale-x-100"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            <SocialIconLinks size="sm" useMagnet />

            <Magnet padding={55} strength={4.5}>
              <button
                type="button"
                onClick={scrollToTop}
                className="holo-reticle font-tech inline-flex h-10 items-center gap-2 bg-[#10091B]/80 px-4 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] backdrop-blur-sm transition-all hover:text-[#D6B5FF] hover:shadow-[0_0_20px_rgba(120,0,255,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
                aria-label="Scroll back to top"
              >
                <span>BACK TO TOP</span>
                <ArrowUp className="h-3.5 w-3.5 text-[#B66AFF]" aria-hidden="true" />
              </button>
            </Magnet>
          </div>
        </div>

        <div className="holo-beam-left mt-7 h-px w-full opacity-45" aria-hidden="true" />

        <div className="mt-6 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
          <span className="font-tech text-xs tracking-[0.09em] uppercase text-[#B9B0CC]">
            Built with React, TypeScript &amp; Three.js WebGL Particle Dragon
          </span>
          <span className="font-tech text-xs font-medium tracking-[0.1em] uppercase text-[#D6B5FF]">
            {PORTFOLIO_PROFILE.availability}
          </span>
        </div>
      </div>
    </footer>
  )
}
