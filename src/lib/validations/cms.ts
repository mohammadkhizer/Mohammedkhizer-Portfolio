import { z } from 'zod';

/**
 * Validates internal relative paths (/contact, /projects#id), anchors (#),
 * mailto:/tel:, or http(s):// URLs. Rejects javascript:, data:, //protocol-relative, etc.
 */
export function isAllowedLink(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return true;
  if (trimmed === '#') return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (/^(mailto:|tel:)/i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const safeLinkSchema = z
  .string()
  .max(300, 'Link must be at most 300 characters')
  .refine(isAllowedLink, {
    message: 'Must be a valid http(s) URL, relative path (/...), #, mailto:, or tel:',
  });

export const requiredSafeLinkSchema = safeLinkSchema.refine((v) => v.trim().length > 0, {
  message: 'Link is required',
});

export const HomeHeroSchema = z
  .object({
    tagline: z.string().trim().min(1, 'Tagline is required').max(100),
    subtitle: z.string().trim().min(1, 'Subtitle is required').max(200),
    primaryButtonText: z.string().trim().min(1, 'Primary button label is required').max(50),
    primaryButtonUrl: requiredSafeLinkSchema,
    secondaryButtonText: z.string().trim().min(1, 'Secondary button label is required').max(50),
    secondaryButtonUrl: requiredSafeLinkSchema,
    cvDownloadUrl: safeLinkSchema.optional().default(''),
    stats: z
      .array(
        z
          .object({
            label: z.string().trim().min(1, 'Stat label is required').max(50),
            value: z.string().trim().min(1, 'Stat value is required').max(50),
            visible: z.boolean().optional().default(true),
          })
          .strict()
      )
      .min(1, 'At least one stat is required')
      .max(8),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const AboutHeroSchema = z
  .object({
    pillText: z.string().trim().min(1, 'Pill text is required').max(120),
    headline: z.string().trim().min(1, 'Headline is required').max(160),
    headlineHighlight: z.string().trim().min(1, 'Highlight text is required').max(160),
    subline: z.string().trim().min(1, 'Subline is required').max(300),
    chips: z.array(z.string().trim().min(1).max(100)).max(10),
    primaryButtonText: z.string().trim().min(1, 'Primary button label is required').max(50),
    primaryButtonUrl: requiredSafeLinkSchema,
    secondaryButtonText: z.string().trim().min(1, 'Secondary button label is required').max(50),
    secondaryButtonUrl: requiredSafeLinkSchema,
    isPublished: z.boolean().default(true),
  })
  .strict();

export const ServiceSchema = z
  .object({
    id: z.string().trim().max(120).optional(),
    title: z.string().trim().min(1, 'Service title is required').max(120),
    shortDescription: z.string().trim().max(300).optional().default(''),
    bullets: z.array(z.string().trim().min(1, 'Bullet cannot be empty').max(200)).min(1, 'At least one bullet is required').max(12),
    timeline: z.string().trim().max(100).optional().default(''),
    buttonText: z.string().trim().min(1, 'Button label is required').max(50),
    buttonUrl: requiredSafeLinkSchema,
    order: z.number().int().min(0).max(1000).default(0),
    featured: z.boolean().default(false),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const ServiceUpdateSchema = ServiceSchema.partial().strict();

export const HowIWorkSchema = z
  .object({
    steps: z
      .array(
        z
          .object({
            stepNumber: z.string().trim().min(1).max(20),
            title: z.string().trim().min(1, 'Step title is required').max(150),
            description: z.string().trim().min(1, 'Step description is required').max(400),
            order: z.number().int().min(0).max(1000).default(0),
            isPublished: z.boolean().default(true),
          })
          .strict()
      )
      .min(1, 'At least one process step is required')
      .max(12),
    communicationLine: z.string().trim().min(1, 'Communication line is required').max(300),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const ClosingCtaSchema = z
  .object({
    heading: z.string().trim().min(1, 'Heading is required').max(160),
    description: z.string().trim().max(400).optional().default(''),
    buttonText: z.string().trim().min(1, 'Button label is required').max(60),
    buttonUrl: requiredSafeLinkSchema,
    statusBadgeText: z.string().trim().max(80).optional().default(''),
    showStatusBadge: z.boolean().default(true),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const TestimonialSchema = z
  .object({
    id: z.string().trim().max(120).optional(),
    clientName: z.string().trim().min(1, 'Client name is required').max(100),
    clientTitle: z.string().trim().max(120).optional().default(''),
    role: z.string().trim().min(1, 'Role is required').max(100),
    business: z.string().trim().min(1, 'Business / Company is required').max(100),
    testimonialText: z.string().trim().min(5, 'Quote must be at least 5 characters').max(800),
    clientImageUrl: safeLinkSchema.optional().default(''),
    rating: z.number().int().min(1).max(5).default(5),
    order: z.number().int().min(0).max(1000).default(0),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const TestimonialUpdateSchema = TestimonialSchema.partial().strict();

export const ProjectSchema = z
  .object({
    id: z.string().trim().max(120).optional(),
    title: z.string().trim().min(1, 'Title is required').max(150),
    description: z.string().trim().max(500).optional().default(''),
    status: z.enum(['Live', 'In development']).default('Live'),
    overview: z.string().trim().min(1, 'Overview is required').max(1500),
    problem: z.string().trim().max(1500).optional().default(''),
    whatIBuilt: z.string().trim().max(1500).optional().default(''),
    result: z.string().trim().max(1000).optional().default(''),
    skillIds: z.array(z.string().trim().min(1).max(50)).max(30).default([]),
    categorySlug: z.string().trim().max(80).optional().default(''),
    liveDemoUrl: safeLinkSchema.optional().default('#'),
    githubRepoUrl: safeLinkSchema.optional().default('#'),
    projectImageUrl: safeLinkSchema.optional().default(''),
    diagramSvg: z.string().max(50000).optional().default(''),
    architectureDiagram: z
      .object({
        title: z.string().trim().max(120).optional().default('How the system is structured'),
        caption: z.string().trim().max(300).optional().default(''),
        nodes: z
          .array(
            z
              .object({
                id: z.string().trim().min(1).max(50),
                label: z.string().trim().min(1).max(80),
                sublabel: z.string().trim().max(80).optional().default(''),
                tech: z.string().trim().max(80).optional().default(''),
              })
              .strict()
          )
          .max(20),
        arrows: z
          .array(
            z
              .object({
                from: z.string().trim().min(1).max(50),
                to: z.string().trim().min(1).max(50),
              })
              .strict()
          )
          .max(30),
      })
      .strict()
      .nullable()
      .optional(),
    order: z.number().int().min(0).max(1000).default(0),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const ProjectUpdateSchema = ProjectSchema.partial().strict();

export const SiteSettingsSchema = z
  .object({
    metaTitle: z.string().trim().min(1, 'Meta title is required').max(150),
    metaDescription: z.string().trim().min(1, 'Meta description is required').max(300),
    footerBio: z.string().trim().min(1, 'Footer bio is required').max(300),
    contactEmail: z.string().trim().email('Valid email is required').max(120),
    contactPhone: z.string().trim().min(3, 'Phone is required').max(40),
    socialLinks: z
      .object({
        github: safeLinkSchema.optional().default(''),
        linkedin: safeLinkSchema.optional().default(''),
        instagram: safeLinkSchema.optional().default(''),
        twitter: safeLinkSchema.optional().default(''),
      })
      .strict(),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const ReorderSchema = z
  .object({
    orderedIds: z.array(z.string().trim().min(1).max(120)).min(1).max(200),
  })
  .strict();

