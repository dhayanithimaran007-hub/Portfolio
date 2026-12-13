import { motion, useReducedMotion } from 'framer-motion'
import { lazy, Suspense, useCallback, useEffect, useRef } from 'react'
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
import { useDragonInteraction } from '../hooks/useDragonInteraction'

const DragonScene = lazy(() =>
  import('../components/dragon/DragonScene').then((mod) => ({
    default: mod.DragonScene,
  }))
)

export function PortfolioPage() {
  const heroStageWrapperRef = useRef<HTMLDivElement>(null)
  const hoverLabelElRef = useRef<HTMLSpanElement | null>(null)
  const scrollProgressRef = useRef(0)
  const prefersReduced = useReducedMotion()

  const { stateRef, handlePointerMove, handlePointerLeave, triggerBurst } =
    useDragonInteraction()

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
            <Suspense
              fallback={
                <div className="absolute inset-0 flex items-center justify-center bg-[#050505]">
                  <span className="font-tech text-[10px] tracking-[0.26em] uppercase text-[#B66AFF]/85">
                    INITIALIZING PARTICLE DRAGON MATRIX...
                  </span>
                </div>
              }
            >
              <DragonScene
                interactionRef={stateRef}
                isLoginOpen={false}
                scrollProgressRef={scrollProgressRef}
                onDragonHoverChange={handleDragonHoverChange}
              />
            </Suspense>
          </motion.div>

          <HeroSection hoverLabelRef={hoverLabelElRef} />

          {/* Blend from the dragon canvas into the page background */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-b from-transparent to-[#050505]"
            aria-hidden="true"
          />
        </div>

        {/* Editorial About with character-by-character scroll reveal & corner parallax */}
        <AboutSection />

        {/* Contrasting Section: What I Explore & Build */}
        <ExploreBuildSection />

        {/* Sticky 3D Spiral & Selected Systems Project Architecture */}
        <ProjectsSection />

        <AchievementsSection />
        <TechnicalLeadershipSection />
        <ExperienceSection />
        <SkillsSection />
        <ContactSection />
      </main>

      <Footer />
    </div>
  )
}
