import { ArrowUpRight, ChevronLeft, ChevronRight, FolderGit2, Info, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { HoloSurface } from '../common/HoloSurface'
import { ResilientImage } from '../common/ResilientImage'
import { SPIRAL_PROJECTS } from './spiralConfig'
import { preloadProjectImage } from './projectImageCache'

interface ProjectCaseOverlayProps {
  openIndex: number | null
  slotRef: React.RefObject<HTMLDivElement | null>
  webglFailed: boolean
  onClose: () => void
  onPrev: () => void
  onNext: () => void
  onJumpToHeroDragon: (sectionId: string) => void
}

function AnimatedStatValue({ rawValue, triggerKey }: { rawValue: string; triggerKey: number }) {
  const [animatedState, setAnimatedState] = useState<{ key: number; text: string } | null>(null)

  useEffect(() => {
    const match = rawValue.match(/^([^0-9.-]*)(-?\d+(?:\.\d+)?)(.*)$/)
    if (!match || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const prefix = match[1]
    const num = Number.parseFloat(match[2])
    const suffix = match[3]
    const decimals = match[2].includes('.') ? match[2].split('.')[1].length : 0

    let rafId = 0
    const delayMs = 420
    const durationMs = 900
    const startWall = performance.now()

    const tick = (now: number) => {
      const elapsed = now - startWall - delayMs
      if (elapsed < 0) {
        setAnimatedState({ key: triggerKey, text: `${prefix}${(0).toFixed(decimals)}${suffix}` })
        rafId = requestAnimationFrame(tick)
        return
      }
      const t = Math.min(1, elapsed / durationMs)
      const eased = 1 - Math.pow(1 - t, 3)
      const currentVal = num * eased
      setAnimatedState({
        key: triggerKey,
        text: t < 1 ? `${prefix}${currentVal.toFixed(decimals)}${suffix}` : rawValue,
      })
      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [rawValue, triggerKey])

  return <>{animatedState && animatedState.key === triggerKey ? animatedState.text : rawValue}</>
}

export function ProjectCaseOverlay({
  openIndex,
  slotRef,
  webglFailed,
  onClose,
  onPrev,
  onNext,
  onJumpToHeroDragon,
}: ProjectCaseOverlayProps) {
  const [previewState, setPreviewState] = useState<{
    key: number | null
    mode: 'primary' | 'secondary'
  }>({ key: null, mode: 'primary' })
  const isOpen = openIndex !== null
  const activeMeta = openIndex !== null ? SPIRAL_PROJECTS[openIndex] : SPIRAL_PROJECTS[0]
  const { project } = activeMeta
  const hasSecondaryPreview = Boolean(project.secondaryImage)
  const rawMode = previewState.key === openIndex ? previewState.mode : 'primary'
  const previewMode: 'primary' | 'secondary' =
    rawMode === 'secondary' && hasSecondaryPreview ? 'secondary' : 'primary'
  const activePreviewSrc =
    previewMode === 'secondary' && project.secondaryImage
      ? project.secondaryImage
      : project.primaryImage
  const activePreviewAlt =
    previewMode === 'secondary' && project.secondaryAlt ? project.secondaryAlt : project.primaryAlt

  useEffect(() => {
    if (!isOpen || openIndex === null) return
    const nextIdx = (openIndex + 1) % SPIRAL_PROJECTS.length
    preloadProjectImage(SPIRAL_PROJECTS[nextIdx].project.primaryImage)
  }, [isOpen, openIndex])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        onPrev()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        onNext()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose, onPrev, onNext])

  const totalStr = String(SPIRAL_PROJECTS.length).padStart(2, '0')
  const caseStr = String((openIndex ?? 0) + 1).padStart(2, '0')
  const itemDelay = (idx: number) => (isOpen ? `${idx * 55 + 320}ms` : '0ms')

  return (
    <div
      role="dialog"
      aria-modal={isOpen ? 'true' : undefined}
      aria-label={isOpen ? `${project.name} case study` : undefined}
      aria-hidden={!isOpen}
      inert={!isOpen ? true : undefined}
      data-open={isOpen ? 'true' : 'false'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="vx-case"
      data-ui-interactive="true"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close project case study"
        className="vx-case-close"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Left transparent slot into which the 3D card flies (renders image plane in non-WebGL mode) */}
      <div ref={slotRef} className="vx-case-slot">
        {webglFailed && isOpen ? (
          <HoloSurface variant="plane" className="flex h-full w-full items-center justify-center p-4">
            <ResilientImage
              key={`${project.id}-${previewMode}-${activePreviewSrc}`}
              src={activePreviewSrc}
              fallbackSrc={previewMode === 'primary' ? project.compactImage : undefined}
              srcSet={
                previewMode === 'primary' && project.compactImage
                  ? `${project.compactImage} 640w, ${project.primaryImage} 1024w`
                  : undefined
              }
              sizes="(max-width: 768px) 92vw, 900px"
              width={previewMode === 'primary' ? project.imageWidth : undefined}
              height={previewMode === 'primary' ? project.imageHeight : undefined}
              alt={activePreviewAlt}
              loading="eager"
              decoding="async"
              className="h-full max-h-full w-full max-w-[1024px] object-contain"
            />
          </HoloSurface>
        ) : null}
      </div>

      {/* Right Chamfered Holographic Case Study Panel */}
      <div
        className="vx-case-panel"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <HoloSurface
          variant="chamfer"
          interactive={false}
          className="p-6 shadow-[0_28px_72px_-16px_rgba(120,0,255,0.42)] sm:p-7"
        >
          {/* 0: Meta case badge */}
          <div
            className="vx-case-item font-tech flex items-center gap-2 text-xs font-medium tracking-[0.12em] uppercase text-[#C4BCD6]"
            style={{ transitionDelay: itemDelay(0) }}
          >
            <span
              className="h-2 w-2"
              style={{
                backgroundColor: activeMeta.dotHex,
                boxShadow: '0 0 8px rgba(120, 0, 255, 0.7)',
              }}
              aria-hidden="true"
            />
            <span className="text-[#D6B5FF]">
              Case {caseStr} / {totalStr}
            </span>
            <span>&middot;</span>
            <span>{project.category}</span>
          </div>

          {/* 1: Large Condensed Project Name */}
          <h3
            className="vx-case-item font-display-condensed mt-3 text-[clamp(34px,4.2vw,58px)] leading-[0.95] font-extrabold text-[#F5F2FF]"
            style={{ transitionDelay: itemDelay(1) }}
          >
            {project.displayTitle ?? project.name}
          </h3>

          {/* 2: Project Headline */}
          <p
            className="vx-case-item mt-1.5 text-base font-semibold text-[#B66AFF] sm:text-lg"
            style={{ transitionDelay: itemDelay(2) }}
          >
            {project.headline}
          </p>

          {/* 3: Open Problem / Engineering Solution Stratum */}
          <div
            className="vx-case-item mt-4 space-y-3 text-sm leading-relaxed text-[#C4BCD6] sm:text-[15px]"
            style={{ transitionDelay: itemDelay(3) }}
          >
            <p className="text-[#F5F2FF]">{project.description}</p>
            <div className="border-l-2 border-[#7800FF] pl-3.5 text-sm">
              <span className="font-tech block text-[11px] font-medium tracking-[0.13em] uppercase text-[#B66AFF]">
                ENGINEERING SOLUTION
              </span>
              <p className="mt-1 leading-relaxed text-[#C4BCD6]">{project.solution}</p>
            </div>
          </div>

          {/* 4: Stats Grid separated by glowing beam */}
          <div
            className="vx-case-item mt-5 pt-4"
            style={{ transitionDelay: itemDelay(4) }}
          >
            <div className="holo-beam-left mb-4 h-px w-full opacity-60" aria-hidden="true" />
            <div className="grid grid-cols-2 gap-4">
              {activeMeta.stats.map((stat) => (
                <div key={stat.label}>
                  <span className="font-display block text-2xl font-bold tracking-tight text-[#F5F2FF] sm:text-3xl">
                    <AnimatedStatValue rawValue={stat.value} triggerKey={openIndex ?? -1} />
                  </span>
                  <span className="font-tech mt-0.5 block text-[11px] font-medium tracking-[0.1em] uppercase text-[#C4BCD6]">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            {project.metricsDisclaimer ? (
              <p className="mt-2.5 flex items-start gap-1.5 text-xs leading-snug text-[#C4BCD6]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B66AFF]" aria-hidden="true" />
                <span>{project.metricsDisclaimer}</span>
              </p>
            ) : null}
          </div>

          {/* 5: Role / Tech Stack & Unboxed Reticle Screenshots Switcher */}
          <div
            className="vx-case-item mt-4 space-y-3 text-sm"
            style={{ transitionDelay: itemDelay(5) }}
          >
            <div className="holo-beam-left h-px w-full opacity-55" aria-hidden="true" />
            <div className="flex items-center justify-between gap-3 py-1">
              <span className="font-tech text-[11px] font-medium tracking-[0.12em] uppercase text-[#C4BCD6]">
                Focus Role
              </span>
              <span className="text-right font-medium text-[#F5F2FF]">{activeMeta.role}</span>
            </div>

            <div className="holo-beam-left h-px w-full opacity-35" aria-hidden="true" />

            <div>
              <span className="font-tech mb-2 block text-[11px] font-medium tracking-[0.12em] uppercase text-[#C4BCD6]">
                Technology Stack
              </span>
              {project.technologyGroups ? (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {project.technologyGroups.map((grp) => (
                    <div key={grp.group} className="border-l border-[#7800FF]/70 pl-2.5">
                      <span className="font-tech block text-[10px] font-medium tracking-[0.1em] uppercase text-[#B66AFF]">
                        {grp.group}
                      </span>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {grp.items.map((tech) => (
                          <span
                            key={tech}
                            className="font-tech border-b border-[#B66AFF]/45 bg-[#10091B]/70 px-2 py-0.5 text-[11px] font-medium tracking-[0.06em] uppercase text-[#E4D4FF]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="font-tech border-b border-[#B66AFF]/45 bg-[#10091B]/70 px-2.5 py-1 text-xs font-medium tracking-[0.08em] uppercase text-[#E4D4FF]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {project.features.length > 0 ? (
              <div>
                <span className="font-tech mb-1.5 block text-[11px] font-medium tracking-[0.12em] uppercase text-[#C4BCD6]">
                  Key Features
                </span>
                <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {project.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs text-[#E4D4FF]">
                      <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#B66AFF]" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {project.highlights && project.highlights.length > 0 ? (
              <div>
                <span className="font-tech mb-1.5 block text-[11px] font-medium tracking-[0.12em] uppercase text-[#C4BCD6]">
                  Project Highlights
                </span>
                <ul className="space-y-1">
                  {project.highlights.map((hl) => (
                    <li key={hl} className="flex items-start gap-2 text-xs leading-snug text-[#C4BCD6]">
                      <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#7800FF]" aria-hidden="true" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-tech text-[11px] font-medium tracking-[0.12em] uppercase text-[#C4BCD6]">
                  {hasSecondaryPreview ? 'Architecture Views' : 'Dashboard Preview'}
                </span>
                {hasSecondaryPreview ? (
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewState({ key: openIndex, mode: 'primary' })}
                      className={`font-tech px-2.5 py-1 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors ${
                        previewMode === 'primary'
                          ? 'bg-[#7800FF] text-[#F5F2FF]'
                          : 'text-[#C4BCD6] hover:text-[#F5F2FF]'
                      }`}
                    >
                      Overview
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewState({ key: openIndex, mode: 'secondary' })}
                      className={`font-tech px-2.5 py-1 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors ${
                        previewMode === 'secondary'
                          ? 'bg-[#7800FF] text-[#F5F2FF]'
                          : 'text-[#C4BCD6] hover:text-[#F5F2FF]'
                      }`}
                    >
                      Pipeline
                    </button>
                  </div>
                ) : null}
              </div>
              <div
                className={`${
                  !hasSecondaryPreview && project.id === 'sentinelai' ? 'aspect-[1366/640]' : 'aspect-[19/10]'
                } overflow-hidden rounded-lg border border-[#302044] bg-[#050505] transition-all duration-300 hover:border-[#B66AFF] hover:shadow-[0_0_22px_rgba(120,0,255,0.35)]`}
              >
                <ResilientImage
                  key={`thumb-${project.id}-${previewMode}-${activePreviewSrc}`}
                  src={activePreviewSrc}
                  fallbackSrc={previewMode === 'primary' ? project.compactImage : undefined}
                  srcSet={
                    previewMode === 'primary' && project.compactImage
                      ? `${project.compactImage} 640w, ${project.primaryImage} 1024w`
                      : undefined
                  }
                  sizes="(max-width: 768px) 90vw, 420px"
                  width={previewMode === 'primary' ? project.imageWidth : undefined}
                  height={previewMode === 'primary' ? project.imageHeight : undefined}
                  loading="eager"
                  decoding="async"
                  alt={activePreviewAlt}
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          </div>

          {/* 6: Action Links + Previous / Next Navigation Controls */}
          <div
            className="vx-case-item mt-5 flex flex-wrap items-center justify-between gap-3"
            style={{ transitionDelay: itemDelay(6) }}
          >
            <div className="flex flex-wrap items-center gap-2">
              {project.liveDemoUrl ? (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group font-tech inline-flex h-11 items-center gap-2 bg-[#7800FF] px-5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F5F2FF] transition-all hover:bg-[#B66AFF] hover:text-[#050505] hover:shadow-[0_0_24px_rgba(120,0,255,0.45)]"
                >
                  <span>Live Demo</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              ) : project.internalTargetId ? (
                <button
                  type="button"
                  onClick={() => onJumpToHeroDragon(project.internalTargetId!)}
                  className="font-tech inline-flex h-11 items-center gap-2 bg-[#7800FF] px-5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F5F2FF] transition-all hover:bg-[#B66AFF] hover:text-[#050505] hover:shadow-[0_0_24px_rgba(120,0,255,0.45)]"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Interact Live</span>
                </button>
              ) : null}

              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="holo-reticle font-tech inline-flex h-11 items-center gap-2 bg-[#0B0B12]/90 px-4 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] transition-colors hover:text-[#D6B5FF]"
                >
                  <FolderGit2 className="h-4 w-4 text-[#B66AFF]" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              ) : !project.internalTargetId ? (
                <span
                  className="font-tech inline-flex h-11 items-center gap-2 border-l border-[#302044] pl-3 text-[11px] font-medium tracking-[0.1em] uppercase text-[#C4BCD6]"
                  title={project.githubStatus}
                >
                  <FolderGit2 className="h-4 w-4 text-[#B66AFF]" aria-hidden="true" />
                  <span>{project.githubStatus}</span>
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous project"
                className="holo-reticle inline-flex h-11 w-11 items-center justify-center bg-[#0B0B12]/90 text-[#F5F2FF] transition-all hover:text-[#D6B5FF] hover:shadow-[0_0_18px_rgba(120,0,255,0.35)]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next project"
                className="holo-reticle inline-flex h-11 w-11 items-center justify-center bg-[#0B0B12]/90 text-[#F5F2FF] transition-all hover:text-[#D6B5FF] hover:shadow-[0_0_18px_rgba(120,0,255,0.35)]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </HoloSurface>
      </div>
    </div>
  )
}
