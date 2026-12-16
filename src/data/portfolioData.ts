import dragonInteractionImg from '../assets/previews/dragon-interaction.svg'
import hackmateRealtimeImg from '../assets/previews/hackmate-realtime.svg'
import smartCampusFlowImg from '../assets/previews/smart-campus-flow.svg'

export interface NavItem {
  label: string
  href: string
  sectionId: string
}

export interface AchievementItem {
  id: string
  category: 'Academic Performance'
  numericValue?: number
  decimals?: number
  suffix?: string
  valueLabel: string
  title: string
  subtitle: string
}

export interface HackathonParticipationItem {
  id: string
  title: string
  statuses: string[]
  event: string
  organization: string
  date?: string
  description: string
  websiteUrl?: string
}

export interface ExperienceItem {
  id: string
  position: string
  organization: string
  period: string
  status: string
  bullets: string[]
  focusTags: string[]
}

export interface OrganizationRoleItem {
  id: string
  role: string
  organization: string
  institution: string
  category: string
  summary: string
  statusBadges: string[]
}

export interface ExploreBuildItem {
  number: string
  title: string
  description: string
  tag: string
}

export interface ProjectMetric {
  label: string
  value: string
  note?: string
}

export interface ProjectTechGroup {
  group: string
  items: string[]
}

export interface ProjectItem {
  id: 'sentinelai' | 'hackmatex' | 'smart-campus' | 'dragon-lore'
  number: string
  code: string
  name: string
  displayTitle?: string
  category: string
  headline: string
  description: string
  problem: string
  solution: string
  technologies: string[]
  technologyGroups?: ProjectTechGroup[]
  features: string[]
  highlights?: string[]
  metrics?: ProjectMetric[]
  metricsDisclaimer?: string
  githubUrl?: string
  liveDemoUrl?: string
  internalTargetId?: string
  githubStatus: string
  primaryImage: string
  compactImage?: string
  imageWidth: number
  imageHeight: number
  secondaryImage?: string
  primaryAlt: string
  secondaryAlt?: string
}

export interface SkillCategory {
  id: string
  label: string
  summary: string
  items: string[]
}

export const PORTFOLIO_PROFILE = {
  brand: 'DM // PORTFOLIO',
  name: 'Dhayanithi Maran',
  primaryRole: 'AI/ML Engineer',
  roleLine: 'AI/ML Engineer | Computer Science Engineering Student',
  availability: 'OPEN TO AI/ML INTERNSHIP OPPORTUNITIES',
  heroHeadlineLine1: 'Engineering Intelligence.',
  heroHeadlineLine2: "Building What's Next.",
  heroDescription:
    'Computer Science Engineering student engineering applied machine learning systems, Generative AI pipelines, and multi-agent full-stack software.',
  heroTagline: 'Curious mind. Engineering mindset. Relentless execution.',
  credibilityHighlights: [
    'AI/ML Intern at BICS Global',
    'Computer Science Engineering Student',
    'Focus: AI & Machine Learning',
  ],
  // Set to your local PDF path (e.g. '/resume.pdf' in public/) or external URL to enable the Hero View Resume CTA
  resumeUrl: undefined as string | undefined,
  email: 'dhayanithimaran.14@gmail.com',
  phoneDisplay: '+91 99626 79862',
  phoneHref: 'tel:+919962679862',
  location: 'Chennai, India',
  linkedinUrl: 'https://www.linkedin.com/in/dhayanithimaran/' as string | undefined,
  githubUrl: 'https://github.com/dhayanithimaran007-hub' as string | undefined,
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'HOME', href: '#hero', sectionId: 'hero' },
  { label: 'ABOUT', href: '#about', sectionId: 'about' },
  { label: 'PROJECTS', href: '#projects', sectionId: 'projects' },
  { label: 'EXPERIENCE', href: '#experience', sectionId: 'experience' },
  { label: 'SKILLS', href: '#skills', sectionId: 'skills' },
  { label: 'CONTACT', href: '#contact', sectionId: 'contact' },
]

export const HERO_INDICATORS = [
  { code: '01', label: 'AI / ML ENGINEERING' },
  { code: '02', label: 'GENERATIVE AI' },
  { code: '03', label: 'MULTI-AGENT SYSTEMS' },
  { code: '04', label: 'FULL-STACK DEVELOPMENT' },
]

export const ABOUT_COPY = {
  heading: 'Beyond the Code.',
  portraitImage: '/images/dhayanithi-portrait.jpg',
  revealParagraph:
    "I'm a Computer Science Engineering student passionate about Artificial Intelligence, Machine Learning and building intelligent systems. I enjoy turning ambitious ideas into practical software, experimenting with multi-agent architectures and exploring how technology can solve real-world problems.",
  institution: 'Rajalakshmi Engineering College',
  academicStatus: 'B.E. Computer Science Engineering • Aug 2025 – May 2029',
  currentCgpa: '9.14 / 10 CGPA',
  focusAreas: 'Applied ML, Generative AI & Multi-Agent Architectures',
}

export const EXPLORE_BUILD_ITEMS: ExploreBuildItem[] = [
  {
    number: '01',
    title: 'Machine Learning',
    tag: 'APPLIED PREDICTION & VALIDATION',
    description:
      'Building classification pipelines on tabular and imbalanced datasets with XGBoost, Scikit-learn, NumPy, and Pandas, focusing on threshold tuning and F1 / PR-AUC metrics.',
  },
  {
    number: '02',
    title: 'Generative AI',
    tag: 'FOUNDATION & LOCAL MODELS',
    description:
      'Exploring Large Language Models, local inference workflows with Ollama, structured prompt evaluation, and reliable AI-driven software integrations.',
  },
  {
    number: '03',
    title: 'Multi-Agent Systems',
    tag: 'STATEFUL ORCHESTRATION',
    description:
      'Experimenting with stateful task delegation graphs in LangGraph where specialized planner, analyzer, and verification agents coordinate over shared state.',
  },
  {
    number: '04',
    title: 'Full-Stack Engineering',
    tag: 'WEB INTERFACES & APIS',
    description:
      'Architecting responsive React + TypeScript interfaces connected to FastAPI REST endpoints, WebSockets, and PostgreSQL / MySQL databases.',
  },
  {
    number: '05',
    title: 'Interactive 3D Experiences',
    tag: 'WEBGL & GLSL SHADERS',
    description:
      'Crafting real-time Three.js scenes, procedural signed-distance surface sampling, custom shader materials, and smooth frame-budgeted cursor physics.',
  },
]

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'tenth',
    category: 'Academic Performance',
    numericValue: 90,
    decimals: 0,
    suffix: '%',
    valueLabel: '90%',
    title: '10th Standard',
    subtitle: 'Consistent foundational performance in core mathematics and science.',
  },
  {
    id: 'twelfth',
    category: 'Academic Performance',
    numericValue: 94.83,
    decimals: 2,
    suffix: '%',
    valueLabel: '94.83%',
    title: '12th Standard',
    subtitle: 'Higher secondary distinction prior to undergraduate computer science studies.',
  },
  {
    id: 'cgpa',
    category: 'Academic Performance',
    numericValue: 9.14,
    decimals: 2,
    suffix: ' / 10',
    valueLabel: '9.14 / 10',
    title: 'Current CGPA',
    subtitle: 'B.E. Computer Science Engineering at Rajalakshmi Engineering College.',
  },
]

export const HACKATHON_PARTICIPATIONS: HackathonParticipationItem[] = [
  {
    id: 'robochipx-2026',
    title: 'ROBOCHIPX 2026',
    statuses: ['PARTICIPANT'],
    event: '24-HOUR INTERCOLLEGIATE HACKATHON',
    organization: 'Rajalakshmi Institute of Technology (RIT), Chennai',
    date: 'July 9–10, 2026',
    description:
      'Participated in ROBOCHIPX, a 24-hour intercollegiate hackathon focused on robotics, VLSI chip design, and artificial intelligence.',
    websiteUrl: 'https://robo-chip-x.vercel.app/',
  },
  {
    id: 'sih-2026',
    title: 'SIH 2026',
    statuses: ['PARTICIPANT'],
    event: 'SMART INDIA HACKATHON 2026 — INTERNAL HACKATHON',
    organization: 'Rajalakshmi Engineering College (REC)',
    description:
      'Participated in the Smart India Hackathon 2026 internal hackathon conducted at Rajalakshmi Engineering College.',
  },
  {
    id: 'clash-of-commits',
    title: 'CLASH OF COMMITS',
    statuses: ['PARTICIPATED', 'SHORTLISTED'],
    event: 'VIT CHENNAI HACKATHON',
    organization: 'VIT Chennai',
    description:
      'Participated in the Clash of Commits hackathon hosted at VIT Chennai and was shortlisted among the participating engineering teams.',
  },
]

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'bics-global',
    position: 'AI/ML Intern',
    organization: 'BICS Global',
    period: 'December 2026 – Present',
    status: 'CURRENT ROLE',
    bullets: [
      'Working with Python programming and Machine Learning concepts.',
      'Gaining practical experience in developing ML solutions.',
      'Applying analytical and programming skills to practical tasks.',
    ],
    focusTags: ['Python', 'Machine Learning', 'Analytical Engineering'],
  },
]

export const ORGANIZATION_ROLES: OrganizationRoleItem[] = [
  {
    id: 'blockchain-innovation-club-rec',
    role: 'Technical Associate',
    organization: 'Blockchain Innovation Club',
    institution: 'Rajalakshmi Engineering College (REC)',
    category: 'Student Organization / Technical Leadership',
    summary:
      'Serving as Technical Associate with the Blockchain Innovation Club, a student organization at Rajalakshmi Engineering College (REC) supporting technical association, peer learning, and engineering community involvement.',
    statusBadges: ['TECHNICAL ASSOCIATE', 'STUDENT ORGANIZATION'],
  },
]

export const PROJECTS: ProjectItem[] = [
  {
    id: 'sentinelai',
    number: '01',
    code: 'PROJECT 01',
    name: 'SentinelAI',
    category: 'Machine Learning / Full-Stack Platform',
    headline: 'Intelligent Transaction Security & Fraud Detection Platform.',
    description:
      'SentinelAI is an end-to-end machine learning-powered fraud detection platform designed to identify suspicious financial transactions using a trained XGBoost classification model.',
    problem:
      'Imbalanced credit card transaction streams require domain-aware preprocessing, tuned gradient-boosted trees, and resilient backend scoring APIs paired with persistent analytics tracking.',
    solution:
      'I independently developed the machine learning pipeline, including data preprocessing, feature engineering, model training, hyperparameter tuning, evaluation, and deployment. The platform provides real-time transaction scoring, bulk CSV analysis, fraud probability assessment, and historical prediction tracking through an interactive dashboard.',
    technologies: [
      'Python',
      'Scikit-learn',
      'XGBoost',
      'Pandas',
      'NumPy',
      'FastAPI',
      'Pydantic',
      'Uvicorn',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Vite',
      'Supabase PostgreSQL',
      'Vercel',
      'Render',
      'GitHub',
    ],
    technologyGroups: [
      {
        group: 'Machine Learning',
        items: ['Python', 'Scikit-learn', 'XGBoost', 'Pandas', 'NumPy'],
      },
      {
        group: 'Backend',
        items: ['FastAPI', 'Pydantic', 'Uvicorn'],
      },
      {
        group: 'Frontend',
        items: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
      },
      {
        group: 'Database & Deployment',
        items: ['Supabase PostgreSQL', 'Vercel', 'Render', 'GitHub'],
      },
    ],
    features: [
      'Real-time Fraud Detection',
      'XGBoost-powered Classification',
      'Single Transaction Analysis',
      'Bulk CSV Transaction Analysis',
      'Fraud Probability Scoring',
      'Prediction History',
      'Interactive Analytics Dashboard',
      'Supabase Database Persistence',
    ],
    highlights: [
      'First end-to-end machine learning project.',
      'Independently implemented the ML training and evaluation pipeline.',
      'Worked with an imbalanced credit card fraud dataset.',
      'Implemented XGBoost with hyperparameter tuning.',
      'Deployed the model through a FastAPI backend.',
      'Built a production-style dashboard with persistent database storage.',
    ],
    metrics: [
      { label: 'Precision', value: '92.59%' },
      { label: 'Recall', value: '78.95%' },
      { label: 'F1-Score', value: '85.23%' },
      { label: 'PR-AUC', value: '82.18%' },
    ],
    githubStatus: 'GitHub repository link pending publication',
    primaryImage: '/images/new%20sentinelai.png',
    imageWidth: 1366,
    imageHeight: 640,
    primaryAlt:
      'SentinelAI Command Dashboard displaying real-time fraud intelligence telemetry, XGBoost fraud engine metrics (Precision 92.59%, Recall 78.95%, F1-Score 85.23%, PR-AUC 82.18%), and PostgreSQL sync',
  },
  {
    id: 'hackmatex',
    number: '02',
    code: 'PROJECT 02',
    name: 'HackMateX',
    category: 'Full-Stack Development',
    headline: 'Find Your Perfect Hackathon Team.',
    description:
      'A hackathon collaboration platform that helps developers discover hackathons and find teammates.',
    problem:
      'Developers attending hackathons frequently struggle to discover compatible teammates across AI, frontend, backend, and design before sprint deadlines.',
    solution:
      'Built and deployed a live responsive platform backed by React, Vite, Tailwind CSS, and Supabase (PostgreSQL + real-time WebSockets).',
    technologies: ['React', 'Vite', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'WebSockets'],
    features: [
      'Skill-based teammate matching',
      'Hackathon team formation',
      'Developer collaboration',
    ],
    liveDemoUrl: 'https://hackmatex.vercel.app',
    githubStatus: 'GitHub repository link pending publication',
    primaryImage: '/images/hackmatex.webp',
    compactImage: '/images/hackmatex-640.webp',
    imageWidth: 1024,
    imageHeight: 475,
    secondaryImage: hackmateRealtimeImg,
    primaryAlt:
      'HackMateX developer collaboration platform dashboard for creating hackathons and finding teams',
    secondaryAlt: 'HackMateX Supabase Postgres real-time collaboration flow',
  },
  {
    id: 'smart-campus',
    number: '03',
    code: 'PROJECT 03',
    name: 'Smart Campus',
    displayTitle: 'Smart Campus – CampusFixit',
    category: 'Desktop Application Development',
    headline: 'Smarter Campus. Better Management.',
    description:
      'Smart campus complaint management and operations platform built with Java Swing and MySQL.',
    problem:
      'Manual campus grievance tracking lacks urgency sorting, clear ownership, and verifiable resolution state updates.',
    solution:
      'Engineered a structured Java Swing desktop application backed by MySQL with role-based permissions, ticket priority tiers, and relational persistence.',
    technologies: ['Java', 'Java Swing', 'MySQL'],
    features: [
      'Role-based access control',
      'Complaint management',
      'Priority tracking',
      'Database integration',
    ],
    githubStatus: 'GitHub repository link pending publication',
    primaryImage: '/images/campusfixit.webp',
    compactImage: '/images/campusfixit-640.webp',
    imageWidth: 1024,
    imageHeight: 546,
    secondaryImage: smartCampusFlowImg,
    primaryAlt:
      'Smart Campus CampusFixit Operations Command Center desktop UI showing live MySQL metrics and complaint analytics',
    secondaryAlt: 'Smart Campus Java Swing workflow pipeline',
  },
  {
    id: 'dragon-lore',
    number: '04',
    code: 'PROJECT 04',
    name: 'Dragon Lore',
    category: 'Interactive 3D / WebGL Experience',
    headline: 'Sculpted Real-Time WebGL Particle Guardian.',
    description:
      'This interactive 3D particle dragon experience powering the signature hero centerpiece with real-time GLSL shaders and physics.',
    problem:
      'Static dark landing hero screens fail to convey technical depth in custom shaders, procedural geometry, and interactive browser kinematics.',
    solution:
      'Constructed procedural signed-distance skull, jaw, teeth, and armored neck geometry sampled into 60,000 neon-purple and violet particles with raycast repulsion and eye tracking.',
    technologies: ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'GLSL', 'Framer Motion'],
    features: [
      '60,000-particle SDF dragon silhouette',
      'Hybrid 3D eyes, eyelids, jaws & fangs',
      'Spring-damper cursor repulsion & click shockwave',
      '±12° yaw & ±7° pitch damped head tracking',
    ],
    internalTargetId: 'hero',
    githubStatus: 'Running live in this portfolio hero',
    primaryImage: '/images/dragon-lore.webp',
    compactImage: '/images/dragon-lore-640.webp',
    imageWidth: 1024,
    imageHeight: 478,
    secondaryImage: dragonInteractionImg,
    primaryAlt: 'Dragon Lore interactive 3D purple particle dragon portfolio hero preview',
    secondaryAlt: 'Dragon Lore cursor kinematics and raycast physics schematic',
  },
]

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'programming',
    label: 'PROGRAMMING',
    summary: 'Core languages for algorithmic problem solving, systems logic, and relational queries.',
    items: ['Python', 'Java', 'C', 'SQL'],
  },
  {
    id: 'ml',
    label: 'MACHINE LEARNING',
    summary: 'Tabular modeling, feature engineering, imbalanced data evaluation, and numerical compute.',
    items: ['Scikit-learn', 'XGBoost', 'NumPy', 'Pandas'],
  },
  {
    id: 'ai',
    label: 'AI / GENERATIVE AI',
    summary: 'Local inference workflows, state-graph orchestration, and agentic reasoning architectures.',
    items: ['LangGraph', 'Ollama', 'Large Language Models', 'Multi-Agent AI Systems'],
  },
  {
    id: 'backend',
    label: 'BACKEND',
    summary: 'Service endpoints and real-time bidirectional communication layers.',
    items: ['FastAPI', 'REST APIs', 'WebSockets'],
  },
  {
    id: 'tools',
    label: 'DEVELOPMENT TOOLS',
    summary: 'Version control, collaborative code management, and local engineering environment.',
    items: ['Git', 'GitHub', 'VS Code'],
  },
  {
    id: 'communication',
    label: 'COMMUNICATION & PROFESSIONAL SKILLS',
    summary:
      'Clear technical articulation, structured documentation, and collaborative team execution.',
    items: [
      'Verbal Communication',
      'Written Communication',
      'Team Collaboration',
      'Technical Presentation',
      'Leadership',
      'Problem Solving',
      'Adaptability',
    ],
  },
]

export const RESEARCH_INTERESTS = [
  {
    title: 'Artificial Intelligence',
    tag: 'FOUNDATIONS',
    note: 'Search, reasoning, decision policies, and adaptive problem formulation.',
  },
  {
    title: 'Machine Learning',
    tag: 'APPLIED MODELING',
    note: 'Supervised classifiers, imbalanced datasets, and threshold calibration.',
  },
  {
    title: 'Deep Learning',
    tag: 'NEURAL SYSTEMS',
    note: 'Representation learning and neural architectures for structured & unstructured inputs.',
  },
  {
    title: 'Generative AI',
    tag: 'FOUNDATION MODELS',
    note: 'Prompt engineering, synthesis workflows, and reliable model evaluation.',
  },
  {
    title: 'Large Language Models',
    tag: 'REASONING & CONTEXT',
    note: 'Tool calling, context grounding, and local deployment via Ollama.',
  },
  {
    title: 'Multi-Agent Systems',
    tag: 'ORCHESTRATION',
    note: 'Stateful task delegation graphs and collaborative agent workflows with LangGraph.',
  },
  {
    title: 'Intelligent Automation',
    tag: 'WORKFLOWS',
    note: 'Bridging APIs, WebSockets, and LLM decisions into dependable software pipelines.',
  },
  {
    title: 'Data Science',
    tag: 'ANALYSIS',
    note: 'Exploratory pipelines, statistical evaluation metrics, and data-centric iteration.',
  },
]
