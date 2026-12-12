import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { SPIRAL_PROJECTS } from './spiralConfig'

interface ProjectIndexDrawerProps {
  isOpen: boolean
  activeIndex: number
  onClose: () => void
  onPreviewProject: (index: number) => void
  onSelectProject: (index: number) => void
}

export function ProjectIndexDrawer({
  isOpen,
  activeIndex,
  onClose,
  onPreviewProject,
  onSelectProject,
}: ProjectIndexDrawerProps) {
  const prefersReduced = useReducedMotion()

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          id="projects-index-dialog"
          role="dialog"
          aria-modal="false"
          aria-label="Portfolio project index"
          className="vx-index"
        >
          {/* Click-outside closer */}
          <div
            className="pointer-events-auto fixed inset-0 -z-10"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="vx-index-sheet"
            data-ui-interactive="true"
          >
            <div className="mb-1 flex items-center justify-between border-b border-[#302044] pb-2 pt-1">
              <span className="font-tech text-xs font-medium tracking-[0.14em] uppercase text-[#B66AFF]">
                INDEX // {String(SPIRAL_PROJECTS.length).padStart(2, '0')} PORTFOLIO PROJECTS
              </span>
              <button
                type="button"
                onClick={onClose}
                className="font-tech text-xs tracking-[0.11em] uppercase text-[#C4BCD6] transition-colors hover:text-[#F5F2FF]"
              >
                ESC TO CLOSE
              </button>
            </div>

            <div className="divide-y divide-[#302044]/75">
              {SPIRAL_PROJECTS.map((item, i) => {
                const isActive = i === activeIndex
                return (
                  <motion.button
                    key={item.project.id}
                    type="button"
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.32,
                      delay: prefersReduced ? 0 : i * 0.018 + 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    onMouseEnter={() => onPreviewProject(i)}
                    onFocus={() => onPreviewProject(i)}
                    onClick={() => onSelectProject(i)}
                    className={`group grid w-full grid-cols-[24px_10px_auto_1fr_auto] items-center gap-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF] ${
                      isActive ? 'text-[#F5F2FF]' : 'text-[#9993A8] hover:text-[#F5F2FF]'
                    }`}
                  >
                    <span className="font-tech text-xs font-semibold text-[#B66AFF]">
                      {String(i + 1).padStart(2, '0')}
                    </span>

                    <span
                      className={`h-2 w-2 rounded-full transition-transform duration-200 ${
                        isActive ? 'scale-[1.35]' : 'group-hover:scale-[1.35]'
                      }`}
                      style={{ backgroundColor: item.dotHex }}
                      aria-hidden="true"
                    />

                    <span className="font-display-condensed text-base font-bold tracking-tight transition-transform duration-200 group-hover:translate-x-1 sm:text-lg">
                      {item.project.name}
                    </span>

                    <span className="hidden truncate pl-2 text-sm text-[#C4BCD6] opacity-90 sm:block">
                      {item.project.headline}
                    </span>

                    <span className="font-tech text-xs font-medium tracking-[0.1em] uppercase text-[#D6B5FF]">
                      {item.year}
                    </span>
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  )
}
