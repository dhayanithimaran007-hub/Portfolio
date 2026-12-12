import { List } from 'lucide-react'
import { SPIRAL_PROJECTS } from './spiralConfig'

interface SpiralTypographyHudProps {
  activeIndex: number
  isHidden: boolean
  hintFaded: boolean
  isIndexOpen: boolean
  barFillRef: React.RefObject<HTMLDivElement | null>
  mobileBarFillRef: React.RefObject<HTMLDivElement | null>
  onToggleIndex: () => void
  onJumpToProject: (index: number) => void
  onOpenActiveProject: () => void
}

export function SpiralTypographyHud({
  activeIndex,
  isHidden,
  hintFaded,
  isIndexOpen,
  barFillRef,
  mobileBarFillRef,
  onToggleIndex,
  onJumpToProject,
  onOpenActiveProject,
}: SpiralTypographyHudProps) {
  const totalStr = String(SPIRAL_PROJECTS.length).padStart(2, '0')
  const count = SPIRAL_PROJECTS.length

  return (
    <>
      {/* Projects Section Top Control Bar (positioned cleanly below fixed navbar) */}
      <div className="vx-topbar" data-hidden={isHidden ? 'true' : 'false'}>
        <div className="flex items-center gap-3">
          <span className="h-px w-6 bg-[#7800FF] sm:w-8" aria-hidden="true" />
          <span className="font-tech text-xs font-medium tracking-[0.15em] uppercase text-[#B66AFF]">
            02 // SELECTED PROJECTS SPIRAL
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenActiveProject}
            className="vx-glass-pill hidden sm:inline-flex"
            aria-label={`Inspect ${SPIRAL_PROJECTS[activeIndex].project.name}`}
          >
            <span>Inspect Case</span>
            <span className="text-[#D6B5FF]">0{activeIndex + 1}</span>
          </button>

          <button
            type="button"
            onClick={onToggleIndex}
            aria-expanded={isIndexOpen}
            aria-controls="projects-index-dialog"
            className="vx-glass-pill"
          >
            <List className="h-3.5 w-3.5 text-[#B66AFF]" aria-hidden="true" />
            <span>Index</span>
            <sup className="font-tech -ml-1 text-[10px] text-[#9993A8]">{totalStr}</sup>
          </button>
        </div>
      </div>

      {/* Bottom-left Scroll-Driven Counter, Sliding Metadata & Condensed Title */}
      <div
        className="vx-caption"
        data-hidden={isHidden || isIndexOpen ? 'true' : 'false'}
      >
        <div className="vx-counter" aria-live="polite">
          <span className="vx-roll-window">
            <span
              className="vx-roll-strip"
              style={{ transform: `translateY(-${activeIndex * 1.3}em)` }}
            >
              {SPIRAL_PROJECTS.map((item, i) => (
                <span key={item.project.id} className="vx-roll-item">
                  {String(i + 1).padStart(2, '0')}
                </span>
              ))}
            </span>
          </span>
          <span className="text-[#9993A8]">/ {totalStr}</span>
        </div>

        <div className="vx-meta-stack">
          {SPIRAL_PROJECTS.map((item, i) => {
            const state = i < activeIndex ? 'before' : i === activeIndex ? 'active' : 'after'
            return (
              <div key={item.project.id} className="vx-meta-item" data-state={state}>
                {item.metaLine}
              </div>
            )
          })}
        </div>

        <p className="vx-hint" data-faded={hintFaded ? 'true' : 'false'}>
          Scroll to travel spiral &middot; Click a card or Enter to open case study
        </p>

        <div className="vx-title-stack">
          {SPIRAL_PROJECTS.map((item, i) => {
            const state = i < activeIndex ? 'before' : i === activeIndex ? 'active' : 'after'
            return (
              <h2 key={item.project.id} className="vx-title-item" data-state={state}>
                <span
                  className="vx-title-dot"
                  style={{
                    backgroundColor: item.dotHex,
                    boxShadow: '0 0 14px rgba(120, 0, 255, 0.55)',
                  }}
                  aria-hidden="true"
                />
                <span>{item.project.name}</span>
              </h2>
            )
          })}
        </div>
      </div>

      {/* Desktop Right-Edge Vertical Progress Meter + Interactive Ticks */}
      <div className="vx-meter" data-hidden={isHidden ? 'true' : 'false'}>
        <div className="vx-ticks" role="tablist" aria-label="Jump to project in spiral">
          {SPIRAL_PROJECTS.map((item, i) => {
            const isActive = i === activeIndex
            return (
              <button
                key={item.project.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Jump to project ${i + 1}: ${item.project.name}`}
                data-active={isActive ? 'true' : 'false'}
                onClick={() => onJumpToProject(i)}
                className="vx-tick-btn"
              >
                <span className="vx-tick-line" aria-hidden="true" />
                <span className="vx-tick-tooltip">
                  {String(i + 1).padStart(2, '0')} &middot; {item.project.name}
                </span>
              </button>
            )
          })}
        </div>

        <div
          className="vx-bar-track"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={count}
          aria-valuenow={activeIndex + 1}
          aria-label="Project spiral scroll progress"
        >
          <div ref={barFillRef} className="vx-bar-fill" />
        </div>
      </div>

      {/* Mobile Horizontal Progress Indicator */}
      <div className="vx-mobile-bar" data-hidden={isHidden ? 'true' : 'false'}>
        <div ref={mobileBarFillRef} className="vx-mobile-bar-fill" />
      </div>
    </>
  )
}
