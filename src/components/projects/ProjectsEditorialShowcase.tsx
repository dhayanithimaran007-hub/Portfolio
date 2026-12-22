import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, FolderGit2, Maximize2, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { HoloSurface } from '../common/HoloSurface'
import { ResilientImage } from '../common/ResilientImage'
import { CINEMATIC_EASE } from '../motion/constants'
import { Magnet } from '../motion/Magnet'
import { preloadProjectImage } from './projectImageCache'
import { SPIRAL_PROJECTS, type SpiralProjectMeta } from './spiralConfig'

interface ProjectsEditorialShowcaseProps {
  onOpenProject: (index: number) => void
  onJumpToHero?: (sectionId: string) => void
}

function FloatingTechRow({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-2">
      {items.map((tech) => (
        <span
          key={tech}
          className="font-tech inline-flex items-center gap-1.5 border-b border-[#7800FF]/55 bg-[#10091B]/65 px-3 py-1.5 text-xs font-medium tracking-[0.09em] uppercase text-[#E4D4FF] backdrop-blur-sm transition-colors hover:border-[#D6B5FF] hover:text-[#F5F2FF]"
        >
          <span className="h-1.5 w-1.5 bg-[#B66AFF]" aria-hidden="true" />
          {tech}
        </span>
      ))}
    </div>
  )
}

interface ProjectActionsProps {
  meta: SpiralProjectMeta
  projectIndex: number
  onOpenProject: (index: number) => void
  onJumpToHero?: (sectionId: string) => void
}

function ProjectActions({ meta, projectIndex, onOpenProject, onJumpToHero }: ProjectActionsProps) {
  const { project } = meta
  return (
    <div className="flex flex-wrap items-center gap-3 pt-1" data-ui-interactive="true">
      <Magnet padding={60} strength={4}>
        <button
          type="button"
          onClick={() => onOpenProject(projectIndex)}
          className="font-tech inline-flex h-11 items-center gap-2 bg-[#7800FF] px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] transition-all hover:bg-[#B66AFF] hover:text-[#050505] hover:shadow-[0_0_26px_rgba(120,0,255,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
        >
          <span>Inspect Case Study</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </Magnet>

      {project.liveDemoUrl ? (
        <a
          href={project.liveDemoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="holo-reticle font-tech inline-flex h-11 items-center gap-2 bg-[#10091B]/80 px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] backdrop-blur-md transition-all hover:text-[#D6B5FF] hover:shadow-[0_0_20px_rgba(120,0,255,0.3)]"
        >
          <span>Live Demo</span>
          <ArrowUpRight className="h-4 w-4 text-[#B66AFF]" aria-hidden="true" />
        </a>
      ) : project.internalTargetId && onJumpToHero ? (
        <button
          type="button"
          onClick={() => onJumpToHero(project.internalTargetId!)}
          className="holo-reticle font-tech inline-flex h-11 items-center gap-2 bg-[#10091B]/80 px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] backdrop-blur-md transition-all hover:text-[#D6B5FF]"
        >
          <Sparkles className="h-4 w-4 text-[#B66AFF]" aria-hidden="true" />
          <span>Interact Live</span>
        </button>
      ) : null}

      {project.githubUrl ? (
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="holo-reticle font-tech inline-flex h-11 items-center gap-2 bg-[#10091B]/80 px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[#F5F2FF] backdrop-blur-md transition-all hover:text-[#D6B5FF]"
        >
          <FolderGit2 className="h-4 w-4 text-[#B66AFF]" aria-hidden="true" />
          <span>GitHub</span>
        </a>
      ) : null}
    </div>
  )
}

interface ProjectPreviewFrameProps {
  imageSrc: string
  compactImageSrc?: string
  width?: number
  height?: number
  alt: string
  tagLabel: string
  aspectClassName?: string
  onExpand: () => void
  className?: string
}

/** Consistent rounded holographic image container with WebP srcset, purple border glow & lightbox trigger. */
function ProjectPreviewFrame({
  imageSrc,
  compactImageSrc,
  width,
  height,
  alt,
  tagLabel,
  aspectClassName = 'aspect-[19/10]',
  onExpand,
  className = '',
}: ProjectPreviewFrameProps) {
  return (
    <HoloSurface variant="plane" depth className={`p-3.5 sm:p-4 ${className}`}>
      <button
        type="button"
        onClick={onExpand}
        aria-label={`Open enlarged preview: ${alt}`}
        className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B66AFF]"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="font-tech text-[11px] font-medium tracking-[0.14em] uppercase text-[#D6B5FF]">
            {tagLabel}
          </span>
          <span className="font-tech inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#C4BCD6] transition-colors group-hover:text-[#F5F2FF]">
            <Maximize2 className="h-3.5 w-3.5 text-[#B66AFF]" aria-hidden="true" />
            <span className="hidden sm:inline">Enlarge</span>
          </span>
        </div>

        <div className={`relative ${aspectClassName} w-full overflow-hidden rounded-xl border border-[#302044] bg-[#050505] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-[#B66AFF] group-hover:shadow-[0_0_34px_rgba(120,0,255,0.45)]`}>
          <ResilientImage
            key={imageSrc}
            src={imageSrc}
            fallbackSrc={compactImageSrc}
            srcSet={compactImageSrc ? `${compactImageSrc} 640w, ${imageSrc} 1024w` : undefined}
            sizes="(max-width: 768px) 92vw, 680px"
            width={width}
            height={height}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full rounded-xl object-contain transition-opacity duration-300 group-hover:opacity-100"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#050505]/75 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            aria-hidden="true"
          />
        </div>
      </button>
    </HoloSurface>
  )
}

/**
 * Staggered asymmetric editorial showcase integrating authentic local project screenshots,
 * consistent 16:9 object-contain aspect frames, click-to-enlarge lightbox, and 3D depth planes.
 */
export function ProjectsEditorialShowcase({
  onOpenProject,
  onJumpToHero,
}: ProjectsEditorialShowcaseProps) {
  const prefersReduced = useReducedMotion()
  const [sentinel, hackmate, smartCampus, dragonLore] = SPIRAL_PROJECTS
  const [lightboxState, setLightboxState] = useState<{
    index: number
    mode: 'primary' | 'secondary'
  } | null>(null)

  useEffect(() => {
    if (!lightboxState) return
    const nextIdx = (lightboxState.index + 1) % SPIRAL_PROJECTS.length
    preloadProjectImage(SPIRAL_PROJECTS[nextIdx].project.primaryImage)

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setLightboxState(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [lightboxState])

  const activeLightbox = lightboxState ? SPIRAL_PROJECTS[lightboxState.index] : null

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-[#050505] via-[#0B0B12] to-[#050505] px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
      <div className="holo-beam-h mx-auto mb-8 max-w-6xl opacity-75 lg:mb-10" aria-hidden="true" />

      <div
        className="holo-ambient-orb pointer-events-none absolute top-24 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full opacity-70"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl space-y-14 lg:space-y-16">
        {/* Editorial Heading */}
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.7, ease: CINEMATIC_EASE }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#7800FF]" aria-hidden="true" />
              <span className="font-tech text-xs font-medium tracking-[0.16em] uppercase text-[#B66AFF] sm:text-[13px]">
                02 // ENGINEERING ARCHITECTURE SHOWCASE
              </span>
            </div>
            <h2 className="font-display portfolio-heading-gradient text-4xl font-bold uppercase tracking-tight sm:text-5xl lg:text-6xl">
              Selected Systems
            </h2>
          </div>

          <p className="font-tech max-w-md border-l border-[#7800FF]/60 pl-4 text-xs leading-relaxed tracking-[0.1em] uppercase text-[#C8C0DA] sm:text-[13px]">
            Asymmetric showcase displaying real application builds, model evaluation runs, and interactive 3D shader systems. Click any preview to enlarge.
          </p>
        </motion.div>

        {/* 1. FLAGSHIP FEATURED COMPOSITION — SentinelAI */}
        <motion.article
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.75, ease: CINEMATIC_EASE }}
          className="space-y-7 lg:space-y-8"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-5 lg:col-span-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-tech bg-[#7800FF]/20 px-3 py-1 text-[11px] font-medium tracking-[0.14em] uppercase text-[#D6B5FF]">
                  FLAGSHIP BUILD // 01
                </span>
                <span className="font-tech text-xs font-medium tracking-[0.12em] uppercase text-[#B66AFF]">
                  {sentinel.project.category}
                </span>
              </div>

              <div>
                <h3 className="font-display-condensed text-[clamp(2.8rem,6.5vw,5rem)] leading-[0.92] font-extrabold text-[#F5F2FF]">
                  {sentinel.project.displayTitle ?? sentinel.project.name}
                </h3>
                <p className="mt-2 text-lg font-medium text-[#D6B5FF] sm:text-xl">
                  {sentinel.project.headline}
                </p>
              </div>

              <div className="space-y-3 text-[15px] leading-relaxed text-[#C4BCD6] sm:text-base">
                <p>{sentinel.project.description}</p>
                <p className="text-[#B9B0CC]">{sentinel.project.solution}</p>
              </div>

              <ProjectActions
                meta={sentinel}
                projectIndex={0}
                onOpenProject={onOpenProject}
                onJumpToHero={onJumpToHero}
              />
            </div>

            {/* Primary SentinelAI Command Dashboard Preview + XGBoost Evaluation Metrics */}
            <div className="relative space-y-4 lg:col-span-7" data-ui-interactive="true">
              <div className="holo-ambient-orb pointer-events-none absolute inset-4 rounded-full" aria-hidden="true" />

              <ProjectPreviewFrame
                imageSrc={sentinel.project.primaryImage}
                compactImageSrc={sentinel.project.compactImage}
                width={sentinel.project.imageWidth}
                height={sentinel.project.imageHeight}
                alt={sentinel.project.primaryAlt}
                tagLabel="01 // SENTINELAI FRAUD DETECTION DASHBOARD"
                aspectClassName="aspect-[1366/640]"
                onExpand={() => setLightboxState({ index: 0, mode: 'primary' })}
              />

              <HoloSurface variant="plane" className="border border-[#302044]/85 p-4 sm:p-5">
                <span className="font-tech mb-3 block text-[11px] font-medium tracking-[0.14em] uppercase text-[#B66AFF]">
                  ACTUAL MODEL PERFORMANCE // XGBOOST EVALUATION
                </span>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {sentinel.stats.map((stat) => (
                    <div key={stat.label} className="border-l-2 border-[#7800FF]/70 pl-3">
                      <span className="font-display block text-2xl font-bold text-[#F5F2FF] sm:text-[1.65rem]">
                        {stat.value}
                      </span>
                      <span className="font-tech mt-0.5 block text-[11px] font-medium tracking-[0.11em] uppercase text-[#B66AFF]">
                        {stat.label}
                      </span>
                    </div>
                  ))}
                </div>
              </HoloSurface>
            </div>
          </div>

          {/* Categorized Tech Stack, Key Features & Project Highlights Band */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12" data-ui-interactive="true">
            {sentinel.project.technologyGroups ? (
              <HoloSurface variant="plane" className="p-5 sm:p-6 md:col-span-2 lg:col-span-5">
                <span className="font-tech mb-4 block text-xs font-medium tracking-[0.14em] uppercase text-[#D6B5FF]">
                  TECHNOLOGY STACK // FULL ARCHITECTURE
                </span>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {sentinel.project.technologyGroups.map((group) => (
                    <div key={group.group} className="space-y-2 border-l-2 border-[#7800FF]/70 pl-3">
                      <span className="font-tech block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#B66AFF]">
                        {group.group}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {group.items.map((item) => (
                          <span
                            key={item}
                            className="font-tech border-b border-[#302044] bg-[#050505]/70 px-2 py-1 text-[11px] font-medium tracking-[0.07em] uppercase text-[#F5F2FF]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </HoloSurface>
            ) : null}

            <HoloSurface variant="plane" className="p-5 sm:p-6 lg:col-span-3">
              <span className="font-tech mb-4 block text-xs font-medium tracking-[0.14em] uppercase text-[#D6B5FF]">
                KEY FEATURES
              </span>
              <ul className="space-y-2">
                {sentinel.project.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-sm leading-snug text-[#E4D4FF]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#B66AFF]" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </HoloSurface>

            {sentinel.project.highlights ? (
              <HoloSurface variant="chamfer" className="p-5 sm:p-6 lg:col-span-4">
                <span className="font-tech mb-4 block text-xs font-medium tracking-[0.14em] uppercase text-[#D6B5FF]">
                  PROJECT HIGHLIGHTS
                </span>
                <ul className="space-y-2.5">
                  {sentinel.project.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#C8C0DA]"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#7800FF]" aria-hidden="true" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </HoloSurface>
            ) : null}
          </div>
        </motion.article>

        {/* 2. STAGGERED ASYMMETRICAL DUO — Smart Campus (CampusFixit) & HackMateX */}
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Smart Campus – CampusFixit (7 cols, Prominent Real Desktop Dashboard Preview) */}
          <motion.article
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.7, ease: CINEMATIC_EASE }}
            className="space-y-6 lg:col-span-7"
          >
            <div data-ui-interactive="true">
              <ProjectPreviewFrame
                imageSrc={smartCampus.project.primaryImage}
                compactImageSrc={smartCampus.project.compactImage}
                width={smartCampus.project.imageWidth}
                height={smartCampus.project.imageHeight}
                alt={smartCampus.project.primaryAlt}
                tagLabel="03 // CAMPUSFIXIT OPERATIONS COMMAND CENTER"
                onExpand={() => setLightboxState({ index: 2, mode: 'primary' })}
              />
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-tech border-l-2 border-[#7800FF] pl-3 text-xs font-medium tracking-[0.12em] uppercase text-[#B66AFF]">
                  {smartCampus.project.category}
                </span>
              </div>

              <div>
                <h3 className="font-display-condensed text-[clamp(2.3rem,5vw,3.8rem)] leading-[0.94] font-extrabold text-[#F5F2FF]">
                  {smartCampus.project.displayTitle ?? smartCampus.project.name}
                </h3>
                <p className="mt-1.5 text-base font-medium text-[#D6B5FF] sm:text-lg">
                  {smartCampus.project.headline}
                </p>
              </div>

              <p className="max-w-xl text-[15px] leading-relaxed text-[#C4BCD6] sm:text-base">
                {smartCampus.project.description} {smartCampus.project.solution}
              </p>

              <FloatingTechRow items={smartCampus.project.technologies} />
              <ProjectActions
                meta={smartCampus}
                projectIndex={2}
                onOpenProject={onOpenProject}
                onJumpToHero={onJumpToHero}
              />
            </div>
          </motion.article>

          {/* HackMateX (5 cols, offset downward asymmetrically) */}
          <motion.article
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.75, delay: 0.12, ease: CINEMATIC_EASE }}
            className="space-y-6 lg:col-span-5 lg:mt-10"
          >
            <div data-ui-interactive="true">
              <ProjectPreviewFrame
                imageSrc={hackmate.project.primaryImage}
                compactImageSrc={hackmate.project.compactImage}
                width={hackmate.project.imageWidth}
                height={hackmate.project.imageHeight}
                alt={hackmate.project.primaryAlt}
                tagLabel="02 // HACKATHON COLLABORATION // LIVE VERCEL"
                onExpand={() => setLightboxState({ index: 1, mode: 'primary' })}
              />
            </div>

            <div className="space-y-4">
              <div>
                <span className="font-tech text-xs font-medium tracking-[0.12em] uppercase text-[#B66AFF]">
                  {hackmate.project.category}
                </span>
                <h3 className="font-display-condensed mt-1 text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[0.94] font-extrabold text-[#F5F2FF]">
                  {hackmate.project.displayTitle ?? hackmate.project.name}
                </h3>
                <p className="mt-1.5 text-base font-medium text-[#D6B5FF]">
                  {hackmate.project.headline}
                </p>
              </div>

              <p className="text-[15px] leading-relaxed text-[#C4BCD6]">
                {hackmate.project.description} {hackmate.project.solution}
              </p>

              <FloatingTechRow items={hackmate.project.technologies} />
              <ProjectActions
                meta={hackmate}
                projectIndex={1}
                onOpenProject={onOpenProject}
                onJumpToHero={onJumpToHero}
              />
            </div>
          </motion.article>
        </div>

        {/* 3. REVERSE CANTILEVERED ROW — Dragon Lore Live WebGL Engine (Schematic View) */}
        <motion.article
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.7, ease: CINEMATIC_EASE }}
          className="grid grid-cols-1 items-center gap-10 border-t border-[#302044]/75 pt-10 lg:grid-cols-12 lg:gap-12"
        >
          <div className="order-2 lg:order-1 lg:col-span-6" data-ui-interactive="true">
            <ProjectPreviewFrame
              imageSrc={dragonLore.project.primaryImage}
              compactImageSrc={dragonLore.project.compactImage}
              width={dragonLore.project.imageWidth}
              height={dragonLore.project.imageHeight}
              alt={dragonLore.project.primaryAlt}
              tagLabel="04 // LIVE 3D WEBGL PARTICLE ARCHITECTURE"
              onExpand={() => setLightboxState({ index: 3, mode: 'primary' })}
            />
          </div>

          <div className="order-1 space-y-5 lg:order-2 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-tech inline-flex items-center gap-2 border-l-2 border-[#7800FF] pl-3 text-xs font-medium tracking-[0.12em] uppercase text-[#B66AFF]">
                <span className="tech-dot h-1.5 w-1.5 bg-[#D6B5FF]" aria-hidden="true" />
                04 // {dragonLore.project.category}
              </span>
            </div>

            <div>
              <h3 className="font-display-condensed text-[clamp(2.4rem,5.2vw,4.1rem)] leading-[0.94] font-extrabold text-[#F5F2FF]">
                {dragonLore.project.displayTitle ?? dragonLore.project.name}
              </h3>
              <p className="mt-1.5 text-base font-medium text-[#D6B5FF] sm:text-lg">
                {dragonLore.project.headline}
              </p>
            </div>

            <p className="max-w-2xl text-[15px] leading-relaxed text-[#C4BCD6] sm:text-base">
              {dragonLore.project.description}
            </p>

            <FloatingTechRow items={dragonLore.project.technologies} />
            <ProjectActions
              meta={dragonLore}
              projectIndex={3}
              onOpenProject={onOpenProject}
              onJumpToHero={onJumpToHero}
            />
          </div>
        </motion.article>
      </div>

      {/* Interactive Click-to-Enlarge Screenshot Lightbox Modal */}
      <AnimatePresence>
        {lightboxState && activeLightbox ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeLightbox.project.displayTitle ?? activeLightbox.project.name} screenshot preview`}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxState(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/92 p-4 backdrop-blur-xl sm:p-8"
            data-ui-interactive="true"
          >
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[min(1240px,94vw)]"
            >
              <HoloSurface variant="chamfer" interactive={false} className="p-4 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-tech block text-xs font-medium tracking-[0.14em] uppercase text-[#B66AFF]">
                      {activeLightbox.project.category}
                    </span>
                    <h4 className="font-display mt-0.5 text-xl font-bold text-[#F5F2FF] sm:text-2xl">
                      {activeLightbox.project.displayTitle ?? activeLightbox.project.name}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    {activeLightbox.project.secondaryImage ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setLightboxState({ ...lightboxState, mode: 'primary' })}
                          className={`font-tech rounded-lg px-3 py-1.5 text-[11px] font-medium tracking-[0.11em] uppercase transition-colors ${
                            lightboxState.mode === 'primary'
                              ? 'bg-[#7800FF] text-[#F5F2FF]'
                              : 'border border-[#302044] text-[#C4BCD6] hover:text-[#F5F2FF]'
                          }`}
                        >
                          Screenshot
                        </button>
                        <button
                          type="button"
                          onClick={() => setLightboxState({ ...lightboxState, mode: 'secondary' })}
                          className={`font-tech rounded-lg px-3 py-1.5 text-[11px] font-medium tracking-[0.11em] uppercase transition-colors ${
                            lightboxState.mode === 'secondary'
                              ? 'bg-[#7800FF] text-[#F5F2FF]'
                              : 'border border-[#302044] text-[#C4BCD6] hover:text-[#F5F2FF]'
                          }`}
                        >
                          Architecture
                        </button>
                      </>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        const targetIdx = lightboxState.index
                        setLightboxState(null)
                        onOpenProject(targetIdx)
                      }}
                      className="font-tech hidden items-center gap-1.5 rounded-lg border border-[#302044] bg-[#10091B] px-3 py-1.5 text-[11px] font-medium tracking-[0.11em] uppercase text-[#D6B5FF] transition-colors hover:border-[#B66AFF] sm:inline-flex"
                    >
                      <span>Case Study</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxState(null)}
                      aria-label="Close enlarged screenshot preview"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#302044] bg-[#0B0B12] text-[#F5F2FF] transition-colors hover:border-[#B66AFF] hover:text-[#D6B5FF]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {(() => {
                  const useSecondary =
                    lightboxState.mode === 'secondary' && Boolean(activeLightbox.project.secondaryImage)
                  const lightboxSrc =
                    useSecondary && activeLightbox.project.secondaryImage
                      ? activeLightbox.project.secondaryImage
                      : activeLightbox.project.primaryImage
                  const lightboxAlt =
                    useSecondary && activeLightbox.project.secondaryAlt
                      ? activeLightbox.project.secondaryAlt
                      : activeLightbox.project.primaryAlt

                  return (
                    <div className="flex w-full items-center justify-center overflow-hidden rounded-xl border border-[#302044] bg-[#050505]">
                      <ResilientImage
                        key={`${activeLightbox.project.id}-${useSecondary ? 'secondary' : 'primary'}-${lightboxSrc}`}
                        src={lightboxSrc}
                        fallbackSrc={!useSecondary ? activeLightbox.project.compactImage : undefined}
                        width={useSecondary ? undefined : activeLightbox.project.imageWidth}
                        height={useSecondary ? undefined : activeLightbox.project.imageHeight}
                        alt={lightboxAlt}
                        loading="eager"
                        decoding="async"
                        style={
                          useSecondary
                            ? undefined
                            : { maxWidth: `min(${activeLightbox.project.imageWidth}px, 100%)` }
                        }
                        className={
                          useSecondary
                            ? 'mx-auto block aspect-[19/10] max-h-[78vh] w-full max-w-[1024px] object-contain'
                            : 'mx-auto block max-h-[78vh] w-auto max-w-full object-contain'
                        }
                      />
                    </div>
                  )
                })()}
              </HoloSurface>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
