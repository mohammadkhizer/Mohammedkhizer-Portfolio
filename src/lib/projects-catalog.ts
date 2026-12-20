export interface CanonicalProjectMeta {
  slug: string;
  legacyId?: string;
  title: string;
  statusLabel?: string;
  overview: string;
  problem: string;
  architecture: string;
  whatIBuilt: string;
  result: string;
  stack: string[];
  imageAlt: string;
  externalUrl?: string;
  externalLabel?: string;
  showArchitectureDiagram?: boolean;
}

export const CANONICAL_PROJECTS: Record<string, CanonicalProjectMeta> = {
  'fashion-studio-inventory': {
    slug: 'fashion-studio-inventory',
    legacyId: '292b1c3e-9783-4071-85d5-c04c222fe85d',
    title: 'Fashion Studio Inventory & Billing System',
    overview:
      'A responsive full-stack web application built to help fashion retail businesses track, manage, and organize inventory, orders, and billing in real time.',
    problem:
      'Stock and sales were tracked manually, causing inventory discrepancies and slow invoicing.',
    architecture:
      'Client (web/mobile) -> Next.js App Router -> Firebase (Auth + Firestore) -> Admin Dashboard -> Live Web Hosting.',
    whatIBuilt:
      'Real-time inventory tracking, order management, barcode generation, sales overview, and digital invoicing.',
    result:
      'Centralized stock, order records, and invoicing in a single real-time dashboard.',
    stack: ['Next.js', 'TypeScript', 'Firebase', 'Tailwind CSS'],
    imageAlt:
      'Fashion Studio Inventory and Billing System dashboard built with Next.js and TypeScript by Mohammed Khizer Shaikh',
    showArchitectureDiagram: true,
  },
  'tech-kurukshetra': {
    slug: 'tech-kurukshetra',
    legacyId: '135d0773-db93-4752-ab6a-7b0f630a3497',
    title: 'Tech Kurukshetra',
    overview:
      'Official public event platform for Tech Kurukshetra, presenting event tracks, schedules, and announcements in one fast web experience.',
    problem:
      'Participants and organizers needed one central, mobile-friendly public event platform for schedules, tracks, and live updates.',
    architecture:
      'Next.js frontend and API routes backed by MongoDB for event data and styled with Tailwind CSS.',
    whatIBuilt:
      'Public event platform with responsive schedule views, track listings, and dynamic event content.',
    result:
      'Live public event platform deployed at techkurukshetra.in.',
    stack: ['Next.js', 'TypeScript', 'MongoDB', 'Tailwind CSS'],
    imageAlt:
      'Tech Kurukshetra public event platform built with Next.js, TypeScript, and MongoDB by Mohammed Khizer Shaikh',
    externalUrl: 'https://techkurukshetra.in',
    externalLabel: 'techkurukshetra.in',
  },
  'campus-hub': {
    slug: 'campus-hub',
    legacyId: '4b8e0a63-ca29-4ef9-8196-d90bb828bf06',
    title: 'Campus Hub',
    statusLabel: 'In development',
    // TODO_CONFIRM: Confirm Campus Hub product description — current tuition-class SaaS vs earlier academic quiz/anti-cheating concept.
    overview:
      'Campus Hub (tuition-class SaaS / earlier academic quiz platform concept — TODO_CONFIRM) built with Next.js, TypeScript, MongoDB, Redis, and LiveKit.',
    problem:
      'Delivering reliable online academic workflows, assessments, and class management in a single real-time web platform.',
    architecture:
      'Next.js App Router + TypeScript frontend connected to MongoDB for persistence, Redis for caching/session state, and LiveKit for real-time sessions.',
    whatIBuilt:
      'Modular full-stack web platform featuring real-time session support, structured data models, and performance-focused UI.',
    result: 'Currently in active development.',
    stack: ['Next.js', 'TypeScript', 'MongoDB', 'Redis', 'LiveKit'],
    imageAlt:
      'Campus Hub web application built with Next.js, TypeScript, MongoDB, Redis, and LiveKit by Mohammed Khizer Shaikh',
  },
};

export function resolveProjectSlug(project: { id?: string; title?: string; slug?: string }): string {
  if (project.slug && CANONICAL_PROJECTS[project.slug]) {
    return project.slug;
  }
  const id = project.id || '';
  const titleLower = (project.title || '').toLowerCase();

  for (const [slug, meta] of Object.entries(CANONICAL_PROJECTS)) {
    if (meta.legacyId && meta.legacyId === id) {
      return slug;
    }
  }
  if (titleLower.includes('inventory')) return 'fashion-studio-inventory';
  if (titleLower.includes('kurukshetra')) return 'tech-kurukshetra';
  if (titleLower.includes('campus hub')) return 'campus-hub';
  return id;
}

export function getCanonicalProjectBySlugOrId(idOrSlug: string): CanonicalProjectMeta | null {
  if (CANONICAL_PROJECTS[idOrSlug]) {
    return CANONICAL_PROJECTS[idOrSlug];
  }
  for (const meta of Object.values(CANONICAL_PROJECTS)) {
    if (meta.legacyId === idOrSlug) {
      return meta;
    }
  }
  return null;
}

