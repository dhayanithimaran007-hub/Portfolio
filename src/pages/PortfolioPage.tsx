import { motion, useReducedMotion } from 'framer-motion'
import {
  lazy,
  startTransition,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { ErrorBoundary } from '../components/common/ErrorBoundary'
import { DragonInteraction } from '../components/dragon/DragonInteraction'
import { Footer } from '../components/layout/Footer'
import { HeroSection } from '../components/layout/HeroSection'
import { Navigation } from '../components/layout/Navigation'
import { CINEMATIC_EASE } from '../components/motion/constants'
import { AboutSection } from '../components/sections/AboutSection'
import { AchievementsSection } from '../components/sections/AchievementsSection'
import { ContactSection } from '../components/sections/ContactSection'
import { ExperienceSection } from '../components/sections/ExperienceSection'
import { ExploreBuildSection } from '../components/sections/ExploreBuildSection'
import { ProjectsSection } from '../components/sections/ProjectsSection'
import { SkillsSection } from '../components/sections/SkillsSection'
import { TechnicalLeadershipSection } from '../components/sections/TechnicalLeadershipSection'
import { NAV_ITEMS } from '../data/portfolioData'
import { useDragonInteraction } from '../hooks/useDragonInteraction'
import { importWithRecovery } from '../utils/reliability'
import { detectWebGLSupport } from '../utils/webglSupport'

const DragonScene = lazy(() =>
  importWithRecovery(
    () =>
      import('../components/dragon/DragonScene').then((mod) => ({
        default: mod.DragonScene,
      })),
    'DragonScene'
  )
)

const VALID_SECTION_IDS = new Set(['hero', ...NAV_ITEMS.map((item) => item.sectionId)])

function DragonHeroBackdrop({ statusLabel }: { statusLabel?: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#050505] via-[#10091B]/45 to-[#050505]">
      <div className="dragon-stage-glow absolute inset-0" />
      <div className="relative flex h-full w-full flex-col items-center justify-center px-6">
        <div
          className="h-64 w-64 rounded-full opacity-45 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(120,0,255,0.42) 0%, rgba(182,106,255,0.16) 55%, transparent 75%)',
          }}
        />
        {statusLabel ? (
          <span className="font-tech mt-6 text-[10px] tracking-[0.26em] uppercase text-[#B66AFF]/85">
            {statusLabel}
          </span>
        ) : null}
      </div>
    </div>
  )
}

export function PortfolioPage() {
  const heroStageWrapperRef = useRef<HTMLDivElement>(null)
  const hoverLabelElRef = useRef<HTMLSpanElement | null>(null)
  const scrollProgressRef = useRef(0)
  const prefersReduced = useReducedMotion()
  const webglSupported = useMemo(() => detectWebGLSupport(), [])
  const [dragonBootReady, setDragonBootReady] = useState(false)

  const { stateRef, handlePointerMove, handlePointerLeave, triggerBurst } =
    useDragonInteraction()

  // Prioritize first paint of Hero typography and navigation before initializing Three.js & 60k SDF buffers
  useEffect(() => {
    if (!webglSupported) return
    let rafId = requestAnimationFrame(() => {
      rafId = 0
      startTransition(() => {
        setDragonBootReady(true)
      })
    })
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [webglSupported])

  // Support direct route URLs (e.g. /projects, /about) & hash links cleanly after Vercel SPA rewrite
  useEffect(() => {
    const hashTarget = window.location.hash.replace('#', '')
    const pathSegment = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase()
    const targetId = VALID_SECTION_IDS.has(hashTarget)
      ? hashTarget
      : VALID_SECTION_IDS.has(pathSegment)
        ? pathSegment
        : null

    if (!targetId || targetId === 'hero') return
    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetId)
      el?.scrollIntoView({ behavior: 'auto', block: 'start' })
    }, 60)
    return () => window.clearTimeout(timer)
  }, [])

  // Imperative DOM-level hover feedback keeps zero React re-renders across the page tree
  const handleDragonHoverChange = useCallback((hovering: boolean) => {
    const wrapper = heroStageWrapperRef.current
    if (wrapper) {
      wrapper.dataset.dragonHover = hovering ? 'true' : 'false'
      wrapper.classList.toggle('cursor-crosshair', hovering)
      wrapper.classList.toggle('cursor-default', !hovering)
    }
    if (hoverLabelElRef.current) {
      hoverLabelElRef.current.textContent = hovering
        ? 'DRAGON PHYSICS // ENGAGED'
        : 'CORE FOCUS PILLARS'
    }
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const h = window.innerHeight || 1
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / h))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="min-h-screen overflow-x-clip bg-[#050505] text-[#F5F2FF]">
      {/* Window-level pointer & touch bridge for the center WebGL dragon */}
      <DragonInteraction
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={triggerBurst}
        isLoginOpen={false}
      />

      <Navigation />

      <main>
        {/* Signature Full-Viewport 3D Particle Dragon Hero */}
        <div
          ref={heroStageWrapperRef}
          data-dragon-hover="false"
          className="hero-stage group/hero relative w-full cursor-default overflow-hidden bg-[#050505]"
        >
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: CINEMATIC_EASE }}
            id="dragon-stage"
            className="hero-render absolute inset-0"
          >
            {webglSupported && dragonBootReady ? (
              <ErrorBoundary
                variant="webgl"
                sectionLabel="DragonHero"
                fallback={<DragonHeroBackdrop />}
              >
                <Suspense
                  fallback={<DragonHeroBackdrop statusLabel="INITIALIZING PARTICLE DRAGON MATRIX..." />}
                >
                  <DragonScene
                    interactionRef={stateRef}
                    isLoginOpen={false}
                    scrollProgressRef={scrollProgressRef}
                    onDragonHoverChange={handleDragonHoverChange}
                  />
                </Suspense>
              </ErrorBoundary>
            ) : (
              <DragonHeroBackdrop />
            )}
          </motion.div>

          <HeroSection hoverLabelRef={hoverLabelElRef} />

          {/* Blend from the dragon canvas into the page background */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-b from-transparent to-[#050505]"
            aria-hidden="true"
          />
        </div>

        <ErrorBoundary variant="section" sectionLabel="About">
          <AboutSection />
        </ErrorBoundary>

        <ErrorBoundary variant="section" sectionLabel="Explore & Build">
          <ExploreBuildSection />
        </ErrorBoundary>

        <ErrorBoundary variant="section" sectionLabel="Projects">
          <ProjectsSection />
        </ErrorBoundary>

        <ErrorBoundary variant="section" sectionLabel="Achievements">
          <AchievementsSection />
        </ErrorBoundary>

        <ErrorBoundary variant="section" sectionLabel="Technical Leadership">
          <TechnicalLeadershipSection />
        </ErrorBoundary>

        <ErrorBoundary variant="section" sectionLabel="Experience">
          <ExperienceSection />
        </ErrorBoundary>

        <ErrorBoundary variant="section" sectionLabel="Skills">
          <SkillsSection />
        </ErrorBoundary>

        <ErrorBoundary variant="section" sectionLabel="Contact">
          <ContactSection />
        </ErrorBoundary>
      </main>

      <Footer />
    </div>
  )
}
