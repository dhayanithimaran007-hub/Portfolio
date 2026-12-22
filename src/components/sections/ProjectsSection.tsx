import { useReducedMotion } from 'framer-motion'
import { FolderGit2 } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { ErrorBoundary } from '../common/ErrorBoundary'
import { CursorFollowPill } from '../projects/CursorFollowPill'
import { ProjectCaseOverlay } from '../projects/ProjectCaseOverlay'
import { ProjectIndexDrawer } from '../projects/ProjectIndexDrawer'
import { preloadProjectImage } from '../projects/projectImageCache'
import { ProjectsEditorialShowcase } from '../projects/ProjectsEditorialShowcase'
import { SPIRAL_PROJECTS } from '../projects/spiralConfig'
import { SpiralTypographyHud } from '../projects/SpiralTypographyHud'
import { importWithRecovery } from '../../utils/reliability'
import { detectWebGLSupport } from '../../utils/webglSupport'

const ProjectsSpiralStage = lazy(() =>
  importWithRecovery(
    () =>
      import('../projects/ProjectsSpiralStage').then((mod) => ({
        default: mod.ProjectsSpiralStage,
      })),
    'ProjectsSpiralStage'
  )
)

const PROJECT_COUNT = SPIRAL_PROJECTS.length

/** Instant Stage-1 placeholder backdrop and skeleton frame rendered prior to WebGL hydration. */
function SpiralStagePlaceholder() {
  return (
    <div className="vx-stage vx-stage-placeholder" aria-hidden="true">
      <div className="vx-stage-core" />
      <div className="vx-stage-skeleton-card" />
    </div>
  )
}

export function ProjectsSection() {
  const runwayRef = useRef<HTMLDivElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const slotRef = useRef<HTMLDivElement>(null)
  const stageElementRef = useRef<HTMLDivElement>(null)
  const barFillRef = useRef<HTMLDivElement>(null)
  const mobileBarFillRef = useRef<HTMLDivElement>(null)

  const scrollProgressRef = useRef(0)
  const hoverPointerRef = useRef({ x: -200, y: -200 })
  const prefersReduced = Boolean(useReducedMotion())

  const [activeIndex, setActiveIndex] = useState(0)
  const [hoveredProjectIndex, setHoveredProjectIndex] = useState<number | null>(null)
  const [hintFaded, setHintFaded] = useState(false)
  const [isIndexOpen, setIsIndexOpen] = useState(false)
  const [openProjectIndex, setOpenProjectIndex] = useState<number | null>(null)
  const [openSlotIndex, setOpenSlotIndex] = useState<number | null>(null)
  const [webglFailed, setWebglFailed] = useState(() => !detectWebGLSupport())
  const [spiralActivated, setSpiralActivated] = useState(() =>
    typeof window !== 'undefined' && detectWebGLSupport()
      ? window.location.hash === '#projects' || window.location.pathname === '/projects'
      : false
  )

  const isCaseOpen = openProjectIndex !== null

  // Stage 1 -> Stage 2 progressive mounting: defer secondary WebGL context & texture queue
  // until user nears #projects so the Hero Dragon gets 100% of initial CPU/GPU bandwidth.
  useEffect(() => {
    if (spiralActivated) return
    const el = runwayRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setSpiralActivated(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSpiralActivated(true)
          io.disconnect()
        }
      },
      { rootMargin: '550px 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [spiralActivated])

  // Stage 4 intelligent cache warm-up: preload ONLY next project when navigating
  useEffect(() => {
    if (!spiralActivated) return
    const nextIdx = (activeIndex + 1) % PROJECT_COUNT
    preloadProjectImage(SPIRAL_PROJECTS[nextIdx].project.primaryImage)
  }, [activeIndex, spiralActivated])

  const getScrollMetrics = useCallback(() => {
    const runway = runwayRef.current
    const pin = pinRef.current
    if (!runway || !pin) return null
    const runwayRect = runway.getBoundingClientRect()
    const totalScrollable = Math.max(1, runway.offsetHeight - pin.offsetHeight)
    const sectionTopDoc = window.scrollY + runwayRect.top
    return { runwayRect, totalScrollable, sectionTopDoc }
  }, [])

  const scrollToProject = useCallback(
    (index: number, behavior: ScrollBehavior = 'smooth') => {
      const m = getScrollMetrics()
      if (!m) return
      const clamped = Math.max(0, Math.min(PROJECT_COUNT - 1, index))
      const fraction = PROJECT_COUNT > 1 ? clamped / (PROJECT_COUNT - 1) : 0
      const targetY = m.sectionTopDoc + fraction * m.totalScrollable
      window.scrollTo({
        top: targetY,
        behavior: prefersReduced ? 'auto' : behavior,
      })
    },
    [getScrollMetrics, prefersReduced]
  )

  // Scroll tracking + 170ms snap settling, gated via IntersectionObserver when runway is far offscreen
  useEffect(() => {
    const runway = runwayRef.current
    const pin = pinRef.current
    if (!runway || !pin) return

    let snapTimer = 0
    let wasPinned = false
    let isNearRunway = true
    let cachedPinHeight = pin.offsetHeight || 580
    let cachedTotalScrollable = Math.max(1, runway.offsetHeight - cachedPinHeight)

    const refreshCachedHeights = () => {
      cachedPinHeight = pin.offsetHeight || 580
      cachedTotalScrollable = Math.max(1, runway.offsetHeight - cachedPinHeight)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        isNearRunway = Boolean(entry?.isIntersecting)
      },
      { rootMargin: '250px 0px' }
    )
    io.observe(runway)

    const computeAndSync = () => {
      if (!isNearRunway) return
      const runwayRect = runway.getBoundingClientRect()
      const raw = (-runwayRect.top / cachedTotalScrollable) * (PROJECT_COUNT - 1)
      const clamped = Math.max(0, Math.min(PROJECT_COUNT - 1, raw))
      scrollProgressRef.current = clamped

      if (clamped > 0.05) {
        setHintFaded(true)
      }

      const currentlyPinned =
        runwayRect.top <= 2 && runwayRect.bottom >= cachedPinHeight - 2
      wasPinned = currentlyPinned

      window.clearTimeout(snapTimer)
      if (currentlyPinned && !isCaseOpen && !isIndexOpen && !webglFailed) {
        snapTimer = window.setTimeout(() => {
          const pNow = scrollProgressRef.current
          const nearest = Math.round(pNow)
          if (Math.abs(pNow - nearest) > 0.01 && wasPinned) {
            scrollToProject(nearest, 'smooth')
          }
        }, 170)
      }
    }

    const onResize = () => {
      refreshCachedHeights()
      computeAndSync()
    }

    computeAndSync()
    window.addEventListener('scroll', computeAndSync, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      io.disconnect()
      window.clearTimeout(snapTimer)
      window.removeEventListener('scroll', computeAndSync)
      window.removeEventListener('resize', onResize)
    }
  }, [isCaseOpen, isIndexOpen, scrollToProject, webglFailed])

  // Block background wheel/touchmove scrolling while modal or index popover is open
  useEffect(() => {
    if (!isCaseOpen && !isIndexOpen) return

    const guardScroll = (e: WheelEvent | TouchEvent) => {
      const target = e.target as HTMLElement | null
      if (target?.closest('.vx-case-panel') || target?.closest('.vx-index-sheet')) {
        return
      }
      e.preventDefault()
    }

    window.addEventListener('wheel', guardScroll, { passive: false })
    window.addEventListener('touchmove', guardScroll, { passive: false })
    return () => {
      window.removeEventListener('wheel', guardScroll)
      window.removeEventListener('touchmove', guardScroll)
    }
  }, [isCaseOpen, isIndexOpen])

  const handleOpenSlot = useCallback(
    (slotIndex: number) => {
      setSpiralActivated(true)
      const projectIdx = slotIndex % PROJECT_COUNT
      setIsIndexOpen(false)
      setHoveredProjectIndex(null)
      setOpenSlotIndex(slotIndex)
      setOpenProjectIndex(projectIdx)
      scrollToProject(projectIdx, 'auto')
    },
    [scrollToProject]
  )

  const handleOpenProjectCanonical = useCallback(
    (projectIdx: number) => {
      const normalized = ((projectIdx % PROJECT_COUNT) + PROJECT_COUNT) % PROJECT_COUNT
      handleOpenSlot(normalized)
    },
    [handleOpenSlot]
  )

  const handleCloseCase = useCallback(() => {
    setOpenProjectIndex(null)
    window.setTimeout(() => {
      setOpenSlotIndex(null)
    }, prefersReduced ? 50 : 880)
  }, [prefersReduced])

  const handlePrevCase = useCallback(() => {
    if (openProjectIndex === null) return
    const nextIdx = (openProjectIndex - 1 + PROJECT_COUNT) % PROJECT_COUNT
    setOpenSlotIndex(nextIdx)
    setOpenProjectIndex(nextIdx)
    scrollToProject(nextIdx, 'auto')
  }, [openProjectIndex, scrollToProject])

  const handleNextCase = useCallback(() => {
    if (openProjectIndex === null) return
    const nextIdx = (openProjectIndex + 1) % PROJECT_COUNT
    setOpenSlotIndex(nextIdx)
    setOpenProjectIndex(nextIdx)
    scrollToProject(nextIdx, 'auto')
  }, [openProjectIndex, scrollToProject])

  const handleJumpToHeroDragon = useCallback(
    (sectionId: string) => {
      setOpenProjectIndex(null)
      setOpenSlotIndex(null)
      const el = document.getElementById(sectionId)
      if (!el) return
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' })
    },
    [prefersReduced]
  )

  const handleStageKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (isCaseOpen) return
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        scrollToProject(Math.min(PROJECT_COUNT - 1, activeIndex + 1))
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        scrollToProject(Math.max(0, activeIndex - 1))
      } else if (e.key === 'Home') {
        e.preventDefault()
        scrollToProject(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        scrollToProject(PROJECT_COUNT - 1)
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleOpenProjectCanonical(activeIndex)
      }
    },
    [activeIndex, handleOpenProjectCanonical, isCaseOpen, scrollToProject]
  )

  const handleProgressTick = useCallback((disp: number) => {
    const norm = Math.max(0, Math.min(1, PROJECT_COUNT > 1 ? disp / (PROJECT_COUNT - 1) : 1))
    if (barFillRef.current) {
      barFillRef.current.style.transform = `scaleY(${norm.toFixed(4)})`
    }
    if (mobileBarFillRef.current) {
      mobileBarFillRef.current.style.transform = `scaleX(${norm.toFixed(4)})`
    }
  }, [])

  return (
    <section
      id="projects"
      aria-label="Interactive 3D Projects Showcase"
      className="relative z-10 bg-[#050505]"
    >
      {/* Interactive 3D Spiral Vortex Stage */}
      {!webglFailed ? (
        <div
          ref={runwayRef}
          className="vx-runway"
          style={{ height: `calc(100svh + ${Math.max(1, PROJECT_COUNT - 1) * 46}svh)` }}
        >
          <div ref={pinRef} className="vx-pin">
            {spiralActivated ? (
              <ErrorBoundary
                variant="webgl"
                sectionLabel="ProjectsSpiral"
                onError={() => setWebglFailed(true)}
                fallback={<SpiralStagePlaceholder />}
              >
                <Suspense fallback={<SpiralStagePlaceholder />}>
                  <ProjectsSpiralStage
                    scrollProgressRef={scrollProgressRef}
                    pointerClientRef={hoverPointerRef}
                    openProjectIndex={openProjectIndex}
                    openSlotIndex={openSlotIndex}
                    slotRef={slotRef}
                    isModalOpen={isCaseOpen}
                    isIndexOpen={isIndexOpen}
                    prefersReducedMotion={prefersReduced}
                    onActiveProjectChange={setActiveIndex}
                    onHoverProjectChange={setHoveredProjectIndex}
                    onSelectSlot={handleOpenSlot}
                    onProgressTick={handleProgressTick}
                    onStageKeyDown={handleStageKeyDown}
                    onWebGLUnavailable={() => setWebglFailed(true)}
                    stageElementRef={stageElementRef}
                  />
                </Suspense>
              </ErrorBoundary>
            ) : (
              <SpiralStagePlaceholder />
            )}

            <SpiralTypographyHud
              activeIndex={activeIndex}
              isHidden={isCaseOpen}
              hintFaded={hintFaded}
              isIndexOpen={isIndexOpen}
              barFillRef={barFillRef}
              mobileBarFillRef={mobileBarFillRef}
              onToggleIndex={() => {
                setSpiralActivated(true)
                setIsIndexOpen((prev) => !prev)
              }}
              onJumpToProject={(idx) => {
                setSpiralActivated(true)
                scrollToProject(idx)
              }}
              onOpenActiveProject={() => handleOpenProjectCanonical(activeIndex)}
            />

            <CursorFollowPill
              hoveredProjectIndex={hoveredProjectIndex}
              pointerClientRef={hoverPointerRef}
              visible={!isCaseOpen && !isIndexOpen}
            />

            <ProjectIndexDrawer
              isOpen={isIndexOpen}
              activeIndex={activeIndex}
              onClose={() => setIsIndexOpen(false)}
              onPreviewProject={(idx) => scrollToProject(idx)}
              onSelectProject={handleOpenProjectCanonical}
            />

            <ProjectCaseOverlay
              openIndex={openProjectIndex}
              slotRef={slotRef}
              webglFailed={false}
              onClose={handleCloseCase}
              onPrev={handlePrevCase}
              onNext={handleNextCase}
              onJumpToHeroDragon={handleJumpToHeroDragon}
            />
          </div>
        </div>
      ) : (
        <>
          {isCaseOpen ? (
            <div className="fixed inset-0 z-50 bg-[#050505]/92 backdrop-blur-md">
              <ProjectCaseOverlay
                openIndex={openProjectIndex}
                slotRef={slotRef}
                webglFailed
                onClose={handleCloseCase}
                onPrev={handlePrevCase}
                onNext={handleNextCase}
                onJumpToHeroDragon={handleJumpToHeroDragon}
              />
            </div>
          ) : null}

          <noscript>
            <p className="px-6 py-4 text-xs text-[#9993A8]">
              <FolderGit2 className="mr-1 inline h-3.5 w-3.5" /> Enable JavaScript/WebGL for the interactive 3D project spiral.
            </p>
          </noscript>
        </>
      )}

      {/* Staggered Asymmetric Engineering Composition below the 3D Spiral */}
      <ProjectsEditorialShowcase
        onOpenProject={handleOpenProjectCanonical}
        onJumpToHero={handleJumpToHeroDragon}
      />
    </section>
  )
}
