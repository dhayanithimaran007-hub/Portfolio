import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NAV_ITEMS, PORTFOLIO_PROFILE } from '../../data/portfolioData'
import { CINEMATIC_EASE } from '../motion/constants'
import { Magnet } from '../motion/Magnet'

export function Navigation() {
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('hero')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sectionIds = ['hero', ...NAV_ITEMS.map((item) => item.sectionId)]
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 48) {
          setActiveSection('hero')
          return
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48) {
          setActiveSection('contact')
          return
        }
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id)
        }
      },
      { rootMargin: '-22% 0px -55% 0px', threshold: [0.05, 0.25, 0.5] }
    )

    const onBoundaryScroll = () => {
      if (window.scrollY < 48) {
        setActiveSection('hero')
      } else if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48) {
        setActiveSection('contact')
      }
    }

    elements.forEach((el) => observer.observe(el))
    window.addEventListener('scroll', onBoundaryScroll, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onBoundaryScroll)
    }
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileMenuOpen])

  const scrollToTarget = (href: string) => {
    setMobileMenuOpen(false)
    const id = href.replace('#', '')
    const el = document.getElementById(id)
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <motion.header
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0, ease: CINEMATIC_EASE }}
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-[#302044] bg-[#050505]/92 backdrop-blur-md'
          : 'bg-gradient-to-b from-[#050505]/92 via-[#050505]/45 to-transparent'
      }`}
      data-ui-interactive="true"
    >
      <div className="mx-auto flex w-full max-w-[1640px] items-center justify-between px-6 py-4 sm:px-10 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-14">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault()
            scrollToTarget('#hero')
          }}
          className="group flex items-center gap-2.5 justify-self-start text-[#F5F2FF] transition-colors hover:text-[#B66AFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B66AFF]"
          aria-label="Back to top of Dhayanithi Maran portfolio"
        >
          <span className="relative flex h-5 w-5 items-center justify-center border border-[#302044] bg-[#10091B] transition-all group-hover:border-[#B66AFF] group-hover:shadow-[0_0_16px_rgba(120,0,255,0.35)]">
            <span className="h-1.5 w-1.5 bg-[#D6B5FF]" />
          </span>
          <span className="font-tech text-xs font-semibold tracking-[0.15em] uppercase sm:text-[13px]">
            {PORTFOLIO_PROFILE.brand}
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center justify-self-center gap-7 lg:flex xl:gap-9">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.sectionId
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  scrollToTarget(item.href)
                }}
                aria-current={isActive ? 'location' : undefined}
                className={`font-tech group relative py-1 text-xs font-medium tracking-[0.14em] uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B66AFF] xl:text-[13px] ${
                  isActive
                    ? 'text-[#D6B5FF]'
                    : 'text-[#C4BCD6] hover:text-[#F5F2FF]'
                }`}
              >
                <span>{item.label}</span>
                {isActive ? (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ duration: 0.35, ease: CINEMATIC_EASE }}
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-[#7800FF]"
                    aria-hidden="true"
                  />
                ) : (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#B66AFF]/75 transition-transform duration-300 group-hover:scale-x-100"
                    aria-hidden="true"
                  />
                )}
              </a>
            )
          })}
        </nav>

        <div className="flex items-center gap-3 justify-self-end">
          <Magnet padding={55} strength={4.5} className="hidden sm:inline-block">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                scrollToTarget('#contact')
              }}
              className="holo-reticle font-tech inline-flex bg-[#10091B]/80 px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] backdrop-blur-md transition-all hover:bg-[#7800FF] hover:text-[#F5F2FF] hover:shadow-[0_0_24px_rgba(120,0,255,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
            >
              LET&apos;S CONNECT
            </a>
          </Magnet>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center border border-[#302044] bg-[#10091B]/95 text-[#F5F2FF] transition-colors hover:border-[#B66AFF] hover:text-[#D6B5FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF] lg:hidden"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
            className="overflow-hidden border-t border-[#302044] bg-[#050505]/96 backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col space-y-1 px-5 py-4">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.sectionId
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault()
                      scrollToTarget(item.href)
                    }}
                    aria-current={isActive ? 'location' : undefined}
                    className={`font-tech flex items-center justify-between border-b border-[#302044]/60 py-3.5 text-[13px] font-medium tracking-[0.14em] uppercase transition-colors ${
                      isActive ? 'text-[#D6B5FF]' : 'text-[#C4BCD6] hover:text-[#F5F2FF]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-xs text-[#D6B5FF]/85">JUMP &rarr;</span>
                  </a>
                )
              })}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </motion.header>
  )
}
