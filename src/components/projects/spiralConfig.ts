import { PROJECTS, type ProjectItem } from '../../data/portfolioData'

export type SpiralCardLayout = 'band' | 'full' | 'side'

export interface SpiralProjectMeta {
  project: ProjectItem
  layout: SpiralCardLayout
  accentHex: string
  cardBg: string
  inkHex: string
  dotHex: string
  cardHeadline: string
  metaLine: string
  year: string
  role: string
  stackSummary: string
  stats: Array<{ value: string; label: string }>
}

export interface SpiralSlotSpec {
  slotIndex: number
  projectIndex: number
  variant: 'primary' | 'secondary' | 'tertiary'
  meta: SpiralProjectMeta
  imageSrc: string
  compactImageSrc?: string
  subtitleTag: string
}

const META_BY_ID: Record<ProjectItem['id'], Omit<SpiralProjectMeta, 'project'>> = {
  sentinelai: {
    layout: 'band',
    accentHex: '#7800FF',
    cardBg: '#120624',
    inkHex: '#F5F2FF',
    dotHex: '#B66AFF',
    cardHeadline: 'Intelligent transaction / fraud defense.',
    metaLine: 'ML & Full-Stack · Python · XGBoost · FastAPI · React · Supabase',
    year: 'Full-Stack ML',
    role: 'End-to-End ML Pipeline, FastAPI & React Platform',
    stackSummary: 'Python · XGBoost · FastAPI · React · TypeScript · Supabase',
    stats: [
      { value: '92.59%', label: 'Precision' },
      { value: '78.95%', label: 'Recall' },
      { value: '85.23%', label: 'F1-Score' },
      { value: '82.18%', label: 'PR-AUC' },
    ],
  },
  hackmatex: {
    layout: 'full',
    accentHex: '#9333FF',
    cardBg: '#15082A',
    inkHex: '#F5F2FF',
    dotHex: '#D6B5FF',
    cardHeadline: 'Find your perfect / hackathon team.',
    metaLine: 'Full-Stack · React · Supabase · WebSockets',
    year: 'Live Demo',
    role: 'Full-Stack Architecture & Real-Time UI',
    stackSummary: 'React · Vite · Tailwind CSS · Supabase · PostgreSQL',
    stats: [
      { value: 'Real-Time', label: 'Skill-Based Teammate Match' },
      { value: 'Vercel', label: 'Public Deployment Live' },
    ],
  },
  'smart-campus': {
    layout: 'side',
    accentHex: '#6300D9',
    cardBg: '#0E071D',
    inkHex: '#F5F2FF',
    dotHex: '#B66AFF',
    cardHeadline: 'Smarter campus. / Better management.',
    metaLine: 'Desktop App · Java · Java Swing · MySQL',
    year: 'Desktop App',
    role: 'Role-Based Access & SQL Integration',
    stackSummary: 'Java · Java Swing · MySQL · Relational Schema',
    stats: [
      { value: 'RBAC', label: 'Multi-Role Access Control' },
      { value: 'MySQL', label: 'Priority Ticket Persistence' },
    ],
  },
  'dragon-lore': {
    layout: 'band',
    accentHex: '#B66AFF',
    cardBg: '#170B2E',
    inkHex: '#F5F2FF',
    dotHex: '#D6B5FF',
    cardHeadline: '60k particle / WebGL guardian.',
    metaLine: '3D Graphics · Three.js · GLSL · Particle Physics',
    year: 'Hero Engine',
    role: 'Procedural SDF & Custom GLSL Shaders',
    stackSummary: 'React · TypeScript · Three.js · R3F · GLSL',
    stats: [
      { value: '60,000', label: 'Sampled Dragon Particles' },
      { value: '±12°', label: 'Spring-Damped Head Yaw' },
    ],
  },
}

export const SPIRAL_PROJECTS: SpiralProjectMeta[] = PROJECTS.map((project) => ({
  project,
  ...META_BY_ID[project.id],
}))

/**
 * Populate 12 spiral slots continuously from the 4 real portfolio projects using actual
 * project screenshots so zero blank or empty SVG cards appear inside the 3D orbital tunnel:
 * turn 0 frames full interfaces, turn 1 frames key detail focus, and turn 2 recedes to core.
 */
export const SPIRAL_SLOT_SPECS: SpiralSlotSpec[] = Array.from({ length: 12 }, (_, slotIndex) => {
  const projectIndex = slotIndex % SPIRAL_PROJECTS.length
  const meta = SPIRAL_PROJECTS[projectIndex]
  const turn = Math.floor(slotIndex / SPIRAL_PROJECTS.length)
  const variant: SpiralSlotSpec['variant'] =
    turn === 0 ? 'primary' : turn === 1 ? 'secondary' : 'tertiary'

  return {
    slotIndex,
    projectIndex,
    variant,
    meta,
    imageSrc: meta.project.primaryImage,
    compactImageSrc: meta.project.compactImage,
    subtitleTag:
      turn === 1
        ? `DETAIL FOCUS · ${meta.stackSummary}`
        : turn === 2
          ? `SYSTEMS VIEW · ${meta.stackSummary}`
          : `${meta.project.category} · ${meta.year}`,
  }
})
