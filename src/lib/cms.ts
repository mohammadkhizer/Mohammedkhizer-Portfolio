import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';
import dbConnect from '@/lib/mongodb';
import HomeHero from '@/models/HomeHero';
import AboutHero from '@/models/AboutHero';
import Service from '@/models/Service';
import HowIWork from '@/models/HowIWork';
import ClosingCta from '@/models/ClosingCta';
import Testimonial from '@/models/Testimonial';
import Project from '@/models/Project';
import SiteSettings from '@/models/SiteSettings';

export const CMS_TAGS = {
  homeHero: 'cms-home-hero',
  aboutHero: 'cms-about-hero',
  services: 'cms-services',
  howIWork: 'cms-how-i-work',
  closingCta: 'cms-closing-cta',
  testimonials: 'cms-testimonials',
  projects: 'cms-projects',
  siteSettings: 'cms-site-settings',
} as const;

// ── STATIC DEFAULTS ──────────────────────────────────────────────────────────

export const DEFAULT_HOME_HERO = {
  tagline: 'Welcome to my space',
  subtitle: 'Full-Stack Web & Mobile Developer',
  primaryButtonText: 'Discuss your project',
  primaryButtonUrl: '/contact',
  secondaryButtonText: 'View Projects',
  secondaryButtonUrl: '/projects',
  cvDownloadUrl: 'https://portfolioimageskhizer.netlify.app/Mohammed-Khizer-Shaikh-CV-2.pdf',
  stats: [
    { label: 'Post-launch Support', value: '30 Days' },
    { label: 'Full-Stack', value: 'Web & Mobile' },
    // TO RE-ENABLE: Add back { label: 'Projects Built', value: 'X+' } after user confirms number
    // TO RE-ENABLE: Add back { label: 'Certifications', value: 'X+' } after user confirms number
  ],
  isPublished: true,
};

export const DEFAULT_ABOUT_HERO = {
  pillText: 'Mohammed Khizer Shaikh • Gujarat, India',
  headline: 'I build systems that save businesses',
  headlineHighlight: 'hours every week.',
  subline: 'Web and mobile apps for businesses across industries.',
  chips: [
    'End-to-end custom systems',
    'Clean, maintainable architecture',
    '30 days dedicated post-launch support',
  ],
  primaryButtonText: 'Discuss your project',
  primaryButtonUrl: '/contact',
  secondaryButtonText: 'See my work',
  secondaryButtonUrl: '/projects',
  isPublished: true,
};

export const DEFAULT_SERVICES = [
  {
    id: 'inventory-billing',
    title: 'Inventory & Billing Systems',
    shortDescription: 'Replace spreadsheets and manual billing with one reliable system for your business.',
    bullets: [
      'Real-time stock tracking across items, categories, and variants',
      'Clean invoicing, order records, and payment tracking',
      'Sales and inventory reports in one place',
      'Admin dashboard for daily operations',
    ],
    // Set timeline via the admin panel once your typical delivery range is confirmed
    timeline: '',
    buttonText: 'Discuss your project',
    buttonUrl: '/contact',
    order: 1,
    featured: true,
    isPublished: true,
  },
  {
    id: 'website-admin',
    title: 'Business Website + Admin Panel',
    shortDescription: 'A fast, responsive website paired with a private panel to manage everything yourself.',
    bullets: [
      'Fast, mobile-responsive site built to turn visitors into enquiries',
      'Admin panel to manage pages, content, products, and services',
      'Structured enquiry inbox so no customer lead is missed',
      'Responsive, fast-loading and secure by default',
    ],
    // Set timeline via the admin panel once your typical delivery range is confirmed
    timeline: '',
    buttonText: 'Discuss your project',
    buttonUrl: '/contact',
    order: 2,
    featured: false,
    isPublished: true,
  },
  {
    id: 'mobile-app',
    title: 'Mobile App Development',
    shortDescription: 'Android and iOS apps built for customer login, orders or bookings, and management.',
    bullets: [
      'Android & iOS app with smooth, responsive performance',
      'Secure user login, profiles, and saved activity',
      'Order placement or booking management with status updates',
      'Admin panel to manage users, listings, and requests',
    ],
    // Set timeline via the admin panel once your typical delivery range is confirmed
    timeline: '',
    buttonText: 'Discuss your project',
    buttonUrl: '/contact',
    order: 3,
    featured: false,
    isPublished: true,
  },
];

export const DEFAULT_HOW_I_WORK = {
  steps: [
    {
      stepNumber: '01',
      title: 'Discovery call: understand your needs and goals',
      description: 'We review how your business operates today, where time is lost, and what the system needs to deliver.',
      order: 1,
      isPublished: true,
    },
    {
      stepNumber: '02',
      title: 'Clear written scope and quote after the discovery call',
      description: 'You receive a written breakdown of features, delivery milestones, and a clear fixed quote after the discovery call.',
      order: 2,
      isPublished: true,
    },
    {
      stepNumber: '03',
      title: 'Weekly build demos',
      description: 'Development moves in weekly iterations so you can test live progress and confirm every detail early.',
      order: 3,
      isPublished: true,
    },
    {
      stepNumber: '04',
      title: 'Launch and 30 days of support',
      description: 'Full production launch, walkthrough for your team, and 30 days of dedicated post-launch support.',
      order: 4,
      isPublished: true,
    },
  ],
  communicationLine: 'One point of contact, WhatsApp/email updates, weekly demo call.',
  isPublished: true,
};

export const DEFAULT_CLOSING_CTA = {
  heading: "Let's Build Something Exceptional Together",
  description: "Need a custom web or mobile system built cleanly from start to finish? Let's talk through your requirements and scope.",
  buttonText: 'Discuss your project',
  buttonUrl: '/contact',
  statusBadgeText: 'Taking on new projects',
  showStatusBadge: true,
  isPublished: true,
};

export const DEFAULT_TESTIMONIALS: never[] = [
  // No default placeholder testimonials — add real ones via /admin/testimonials
];

export const DEFAULT_SITE_SETTINGS = {
  metaTitle: 'Mohammed Khizer Shaikh | Web & Mobile Systems for Businesses',
  metaDescription: 'Full-Stack Web & Mobile Developer building web and mobile systems for businesses.',
  footerBio: 'Full-Stack Web & Mobile Developer building web and mobile systems for businesses.',
  contactEmail: 'work.mkhizer@gmail.com',
  contactPhone: '+91 9510865651',
  socialLinks: {
    github: 'https://github.com/mohammadkhizer',
    linkedin: 'https://in.linkedin.com/in/mohammed-khizer-shaikh',
    instagram: 'https://www.instagram.com/khizerrrr11/',
    twitter: '',
  },
  isPublished: true,
};

// ── DATA FETCHERS (CACHED + LEAN + PROJECTED + SAFE FALLBACK) ───────────────

export const getHomeHeroData = unstable_cache(
  async () => {
    try {
      await dbConnect();
      const doc: any = await HomeHero.findOne({ isPublished: true })
        .select('-updatedBy -__v -_id')
        .lean();
      if (!doc) return DEFAULT_HOME_HERO;
      const visibleStats = Array.isArray(doc.stats)
        ? doc.stats
            .filter((s: any) => s.visible !== false && s.label?.trim() && s.value?.trim())
            .map((s: any) => ({ label: s.label, value: s.value, visible: true }))
        : [];
      return {
        tagline: doc.tagline || DEFAULT_HOME_HERO.tagline,
        subtitle: doc.subtitle || DEFAULT_HOME_HERO.subtitle,
        primaryButtonText: doc.primaryButtonText || DEFAULT_HOME_HERO.primaryButtonText,
        primaryButtonUrl: doc.primaryButtonUrl || DEFAULT_HOME_HERO.primaryButtonUrl,
        secondaryButtonText: doc.secondaryButtonText || DEFAULT_HOME_HERO.secondaryButtonText,
        secondaryButtonUrl: doc.secondaryButtonUrl || DEFAULT_HOME_HERO.secondaryButtonUrl,
        cvDownloadUrl: doc.cvDownloadUrl || DEFAULT_HOME_HERO.cvDownloadUrl,
        stats: visibleStats.length > 0 ? visibleStats : DEFAULT_HOME_HERO.stats,
        isPublished: true,
      };
    } catch {
      return DEFAULT_HOME_HERO;
    }
  },
  ['cms-home-hero'],
  { tags: [CMS_TAGS.homeHero], revalidate: 3600 }
);

export const getAboutHeroData = unstable_cache(
  async () => {
    try {
      await dbConnect();
      const doc: any = await AboutHero.findOne({ isPublished: true })
        .select('-updatedBy -__v -_id')
        .lean();
      if (!doc) return DEFAULT_ABOUT_HERO;
      return {
        pillText: doc.pillText || DEFAULT_ABOUT_HERO.pillText,
        headline: doc.headline || DEFAULT_ABOUT_HERO.headline,
        headlineHighlight: doc.headlineHighlight || DEFAULT_ABOUT_HERO.headlineHighlight,
        subline: doc.subline || DEFAULT_ABOUT_HERO.subline,
        chips: doc.chips?.length ? doc.chips : DEFAULT_ABOUT_HERO.chips,
        primaryButtonText: doc.primaryButtonText || DEFAULT_ABOUT_HERO.primaryButtonText,
        primaryButtonUrl: doc.primaryButtonUrl || DEFAULT_ABOUT_HERO.primaryButtonUrl,
        secondaryButtonText: doc.secondaryButtonText || DEFAULT_ABOUT_HERO.secondaryButtonText,
        secondaryButtonUrl: doc.secondaryButtonUrl || DEFAULT_ABOUT_HERO.secondaryButtonUrl,
        isPublished: true,
      };
    } catch {
      return DEFAULT_ABOUT_HERO;
    }
  },
  ['cms-about-hero'],
  { tags: [CMS_TAGS.aboutHero], revalidate: 3600 }
);

export const getServicesData = unstable_cache(
  async () => {
    try {
      await dbConnect();
      const docs: any[] = await Service.find({ isPublished: true })
        .select('-updatedBy -__v')
        .sort({ order: 1, createdAt: 1 })
        .lean();
      if (!docs || docs.length === 0) return DEFAULT_SERVICES;
      return docs.map((d: any) => ({
        id: d.id || String(d._id),
        title: d.title,
        shortDescription: d.shortDescription || '',
        bullets: d.bullets || [],
        timeline: d.timeline || '',
        buttonText: d.buttonText || 'Discuss your project',
        buttonUrl: d.buttonUrl || '/contact',
        order: d.order ?? 0,
        featured: !!d.featured,
        isPublished: true,
      }));
    } catch {
      return DEFAULT_SERVICES;
    }
  },
  ['cms-services'],
  { tags: [CMS_TAGS.services], revalidate: 3600 }
);

export const getHowIWorkData = unstable_cache(
  async () => {
    try {
      await dbConnect();
      const doc: any = await HowIWork.findOne({ isPublished: true })
        .select('-updatedBy -__v -_id')
        .lean();
      if (!doc) return DEFAULT_HOW_I_WORK;
      const steps = (doc.steps || [])
        .filter((s: any) => s.isPublished !== false)
        .sort((a: any, b: any) => (a.order || 0) - (b.order || 0))
        .map((s: any) => ({
          stepNumber: s.stepNumber,
          title: s.title,
          description: s.description,
          order: s.order,
          isPublished: true,
        }));
      return {
        steps: steps.length ? steps : DEFAULT_HOW_I_WORK.steps,
        communicationLine: doc.communicationLine || DEFAULT_HOW_I_WORK.communicationLine,
        isPublished: true,
      };
    } catch {
      return DEFAULT_HOW_I_WORK;
    }
  },
  ['cms-how-i-work'],
  { tags: [CMS_TAGS.howIWork], revalidate: 3600 }
);

export const getClosingCtaData = unstable_cache(
  async () => {
    try {
      await dbConnect();
      const doc: any = await ClosingCta.findOne({ isPublished: true })
        .select('-updatedBy -__v -_id')
        .lean();
      if (!doc) return DEFAULT_CLOSING_CTA;
      return {
        heading: doc.heading || DEFAULT_CLOSING_CTA.heading,
        description: doc.description || DEFAULT_CLOSING_CTA.description,
        buttonText: doc.buttonText || DEFAULT_CLOSING_CTA.buttonText,
        buttonUrl: doc.buttonUrl || DEFAULT_CLOSING_CTA.buttonUrl,
        statusBadgeText: doc.statusBadgeText || DEFAULT_CLOSING_CTA.statusBadgeText,
        showStatusBadge: doc.showStatusBadge !== false,
        isPublished: true,
      };
    } catch {
      return DEFAULT_CLOSING_CTA;
    }
  },
  ['cms-closing-cta'],
  { tags: [CMS_TAGS.closingCta], revalidate: 3600 }
);

export const getTestimonialsData = unstable_cache(
  async () => {
    try {
      await dbConnect();
      const docs: any[] = await Testimonial.find({ isPublished: true })
        .select('-updatedBy -__v')
        .sort({ order: 1, createdAt: -1 })
        .lean();
      if (!docs || docs.length === 0) return DEFAULT_TESTIMONIALS;
      return docs.map((d: any) => ({
        id: d.id || String(d._id),
        clientName: d.clientName,
        clientTitle: d.clientTitle || (d.role && d.business ? `${d.role}, ${d.business}` : d.role || d.business || ''),
        role: d.role || '',
        business: d.business || '',
        testimonialText: d.testimonialText,
        clientImageUrl: d.clientImageUrl || '',
        rating: d.rating || 5,
        order: d.order || 0,
        isPublished: true,
      }));
    } catch {
      return DEFAULT_TESTIMONIALS;
    }
  },
  ['cms-testimonials'],
  { tags: [CMS_TAGS.testimonials], revalidate: 3600 }
);

export const getProjectsData = unstable_cache(
  async () => {
    try {
      await dbConnect();
      const docs: any[] = await Project.find({ isPublished: true })
        .select('-updatedBy -__v')
        .sort({ order: 1, createdAt: -1 })
        .lean();
      if (!docs || docs.length === 0) return [];
      return docs.map((p: any) => ({
        id: p.id || String(p._id),
        title: p.title,
        description: p.description,
        status: p.status || 'Live',
        overview: p.overview || p.description,
        problem: p.problem || '',
        whatIBuilt: p.whatIBuilt || '',
        result: p.result || '',
        projectImageUrl: p.projectImageUrl,
        liveDemoUrl: p.liveDemoUrl,
        githubRepoUrl: p.githubRepoUrl,
        skillIds: p.skillIds || [],
        categorySlug: p.categorySlug,
        diagramSvg: p.diagramSvg || '',
        architectureDiagram: p.architectureDiagram || null,
        order: p.order || 0,
        isPublished: true,
      }));
    } catch {
      return [];
    }
  },
  ['cms-projects'],
  { tags: [CMS_TAGS.projects], revalidate: 3600 }
);

export async function getProjectData(id: string) {
  const fetchCached = unstable_cache(
    async (projectId: string) => {
      try {
        await dbConnect();
        let doc: any = await Project.findOne({ id: projectId, isPublished: true })
          .select('-updatedBy -__v')
          .lean();
        if (!doc) {
          try {
            doc = await Project.findOne({ _id: projectId, isPublished: true })
              .select('-updatedBy -__v')
              .lean();
          } catch {
            // Not a Mongo ObjectId
          }
        }
        if (!doc) return null;
        return {
          id: doc.id || String(doc._id),
          title: doc.title,
          description: doc.description,
          status: doc.status || 'Live',
          overview: doc.overview || doc.description,
          problem: doc.problem || '',
          whatIBuilt: doc.whatIBuilt || '',
          result: doc.result || '',
          projectImageUrl: doc.projectImageUrl,
          liveDemoUrl: doc.liveDemoUrl,
          githubRepoUrl: doc.githubRepoUrl,
          skillIds: doc.skillIds || [],
          categorySlug: doc.categorySlug,
          diagramSvg: doc.diagramSvg || '',
          architectureDiagram: doc.architectureDiagram || null,
          order: doc.order || 0,
          isPublished: true,
        };
      } catch {
        return null;
      }
    },
    ['cms-project-detail', id],
    { tags: [CMS_TAGS.projects], revalidate: 3600 }
  );
  return fetchCached(id);
}

export const getSiteSettingsData = unstable_cache(
  async () => {
    try {
      await dbConnect();
      const doc: any = await SiteSettings.findOne({ isPublished: true })
        .select('-updatedBy -__v -_id')
        .lean();
      if (!doc) return DEFAULT_SITE_SETTINGS;
      return {
        metaTitle: doc.metaTitle || DEFAULT_SITE_SETTINGS.metaTitle,
        metaDescription: doc.metaDescription || DEFAULT_SITE_SETTINGS.metaDescription,
        footerBio: doc.footerBio || DEFAULT_SITE_SETTINGS.footerBio,
        contactEmail: doc.contactEmail || DEFAULT_SITE_SETTINGS.contactEmail,
        contactPhone: doc.contactPhone || DEFAULT_SITE_SETTINGS.contactPhone,
        socialLinks: {
          github: doc.socialLinks?.github || DEFAULT_SITE_SETTINGS.socialLinks.github,
          linkedin: doc.socialLinks?.linkedin || DEFAULT_SITE_SETTINGS.socialLinks.linkedin,
          instagram: doc.socialLinks?.instagram || DEFAULT_SITE_SETTINGS.socialLinks.instagram,
          twitter: doc.socialLinks?.twitter || '',
        },
        isPublished: true,
      };
    } catch {
      return DEFAULT_SITE_SETTINGS;
    }
  },
  ['cms-site-settings'],
  { tags: [CMS_TAGS.siteSettings], revalidate: 3600 }
);

// ── REVALIDATION UTILITIES ───────────────────────────────────────────────────

export async function revalidatePortfolio() {
  try {
    Object.values(CMS_TAGS).forEach((tag) => {
      revalidateTag(tag);
    });
    revalidatePath('/', 'page');
    revalidatePath('/about', 'page');
    revalidatePath('/projects', 'page');
    revalidatePath('/projects/[id]', 'page');
    revalidatePath('/sitemap.xml');
  } catch (error) {
    console.warn('Revalidation warning:', error);
  }
}
