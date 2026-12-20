/**
 * Idempotent seed & migration script for all CMS collections and existing projects.
 * Run with: npm run seed
 * - Uses MONGODB_URI (with fallback to MONGO_URI for legacy .env compatibility).
 * - Never overwrites existing documents.
 * - Migrates existing Project documents by adding missing case-study fields only.
 */

import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is missing in environment. Please define it in your .env file.');
  process.exit(1);
}

const HomeHeroSchema = new mongoose.Schema(
  {
    id: { type: String, default: 'main-hero' },
    tagline: String,
    subtitle: String,
    primaryButtonText: String,
    primaryButtonUrl: String,
    secondaryButtonText: String,
    secondaryButtonUrl: String,
    cvDownloadUrl: String,
    stats: [{ label: String, value: String, visible: { type: Boolean, default: true } }],
    isPublished: { type: Boolean, default: true },
    updatedBy: String,
  },
  { timestamps: true, collection: 'home_hero' }
);

const AboutHeroSchema = new mongoose.Schema(
  {
    id: { type: String, default: 'main-about-hero' },
    pillText: String,
    headline: String,
    headlineHighlight: String,
    subline: String,
    chips: [String],
    primaryButtonText: String,
    primaryButtonUrl: String,
    secondaryButtonText: String,
    secondaryButtonUrl: String,
    isPublished: { type: Boolean, default: true },
    updatedBy: String,
  },
  { timestamps: true, collection: 'about_hero' }
);

const ServiceSchema = new mongoose.Schema(
  {
    id: String,
    title: String,
    shortDescription: String,
    bullets: [String],
    timeline: String,
    buttonText: String,
    buttonUrl: String,
    order: Number,
    featured: Boolean,
    isPublished: { type: Boolean, default: true },
    updatedBy: String,
  },
  { timestamps: true, collection: 'services' }
);

const HowIWorkSchema = new mongoose.Schema(
  {
    id: { type: String, default: 'main-how-i-work' },
    steps: [
      {
        stepNumber: String,
        title: String,
        description: String,
        order: Number,
        isPublished: Boolean,
      },
    ],
    communicationLine: String,
    isPublished: { type: Boolean, default: true },
    updatedBy: String,
  },
  { timestamps: true, collection: 'how_i_work' }
);

const ClosingCtaSchema = new mongoose.Schema(
  {
    id: { type: String, default: 'main-closing-cta' },
    heading: String,
    description: String,
    buttonText: String,
    buttonUrl: String,
    statusBadgeText: String,
    showStatusBadge: Boolean,
    isPublished: { type: Boolean, default: true },
    updatedBy: String,
  },
  { timestamps: true, collection: 'closing_cta' }
);

const TestimonialSchema = new mongoose.Schema(
  {
    id: String,
    clientName: String,
    clientTitle: String,
    role: String,
    business: String,
    testimonialText: String,
    clientImageUrl: String,
    rating: Number,
    order: Number,
    isPublished: { type: Boolean, default: true },
    updatedBy: String,
  },
  { timestamps: true, collection: 'testimonials' }
);

const ProjectSchema = new mongoose.Schema(
  {
    id: String,
    title: String,
    description: String,
    projectImageUrl: String,
    liveDemoUrl: String,
    githubRepoUrl: String,
    skillIds: [String],
    categorySlug: String,
    status: String,
    overview: String,
    problem: String,
    whatIBuilt: String,
    result: String,
    diagramSvg: String,
    architectureDiagram: {
      title: String,
      caption: String,
      nodes: [{ id: String, label: String, sublabel: String, tech: String }],
      arrows: [{ from: String, to: String }],
    },
    order: Number,
    isPublished: { type: Boolean, default: true },
    updatedBy: String,
  },
  { timestamps: true, collection: 'projects', strict: false }
);

const SiteSettingsSchema = new mongoose.Schema(
  {
    id: { type: String, default: 'main-site-settings' },
    metaTitle: String,
    metaDescription: String,
    footerBio: String,
    contactEmail: String,
    contactPhone: String,
    socialLinks: {
      github: String,
      linkedin: String,
      instagram: String,
      twitter: String,
    },
    isPublished: { type: Boolean, default: true },
    updatedBy: String,
  },
  { timestamps: true, collection: 'site_settings' }
);

async function runSeed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log('Connected.');

  const HomeHero = mongoose.models.HomeHero || mongoose.model('HomeHero', HomeHeroSchema);
  const AboutHero = mongoose.models.AboutHero || mongoose.model('AboutHero', AboutHeroSchema);
  const Service = mongoose.models.Service || mongoose.model('Service', ServiceSchema);
  const HowIWork = mongoose.models.HowIWork || mongoose.model('HowIWork', HowIWorkSchema);
  const ClosingCta = mongoose.models.ClosingCta || mongoose.model('ClosingCta', ClosingCtaSchema);
  const Testimonial = mongoose.models.Testimonial || mongoose.model('Testimonial', TestimonialSchema);
  const Project = mongoose.models.Project || mongoose.model('Project', ProjectSchema);
  const SiteSettings = mongoose.models.SiteSettings || mongoose.model('SiteSettings', SiteSettingsSchema);

  // 1. HomeHero (singleton, insert only if empty)
  if ((await HomeHero.countDocuments()) === 0) {
    await HomeHero.create({
      id: 'main-hero',
      tagline: 'Welcome to my space',
      subtitle: 'Full-Stack Web & Mobile Developer',
      primaryButtonText: 'Discuss your project',
      primaryButtonUrl: '/contact',
      secondaryButtonText: 'View Projects',
      secondaryButtonUrl: '/projects',
      cvDownloadUrl: 'https://portfolioimageskhizer.netlify.app/Mohammed-Khizer-Shaikh-CV-2.pdf',
      stats: [
        { label: 'Post-launch Support', value: '30 Days', visible: true },
        { label: 'Full-Stack', value: 'Web & Mobile', visible: true },
      ],
      isPublished: true,
      updatedBy: 'seed-script',
    });
    console.log('✓ HomeHero seeded.');
  } else {
    console.log('• HomeHero already exists. Skipped.');
  }

  // 2. AboutHero (singleton, insert only if empty)
  if ((await AboutHero.countDocuments()) === 0) {
    await AboutHero.create({
      id: 'main-about-hero',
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
      updatedBy: 'seed-script',
    });
    console.log('✓ AboutHero seeded.');
  } else {
    console.log('• AboutHero already exists. Skipped.');
  }

  // 3. Services (insert only if empty)
  if ((await Service.countDocuments()) === 0) {
    await Service.create([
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
        timeline: '',
        buttonText: 'Discuss your project',
        buttonUrl: '/contact',
        order: 1,
        featured: true,
        isPublished: true,
        updatedBy: 'seed-script',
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
        timeline: '',
        buttonText: 'Discuss your project',
        buttonUrl: '/contact',
        order: 2,
        featured: false,
        isPublished: true,
        updatedBy: 'seed-script',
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
        timeline: '',
        buttonText: 'Discuss your project',
        buttonUrl: '/contact',
        order: 3,
        featured: false,
        isPublished: true,
        updatedBy: 'seed-script',
      },
    ]);
    console.log('✓ Services seeded.');
  } else {
    console.log('• Services already exist. Skipped.');
  }

  // 4. HowIWork (singleton, insert only if empty)
  if ((await HowIWork.countDocuments()) === 0) {
    await HowIWork.create({
      id: 'main-how-i-work',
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
      updatedBy: 'seed-script',
    });
    console.log('✓ HowIWork seeded.');
  } else {
    console.log('• HowIWork already exists. Skipped.');
  }

  // 5. ClosingCta (singleton, insert only if empty)
  if ((await ClosingCta.countDocuments()) === 0) {
    await ClosingCta.create({
      id: 'main-closing-cta',
      heading: "Let's Build Something Exceptional Together",
      description: "Need a custom web or mobile system built cleanly from start to finish? Let's talk through your requirements and scope.",
      buttonText: 'Discuss your project',
      buttonUrl: '/contact',
      statusBadgeText: 'Taking on new projects',
      showStatusBadge: true,
      isPublished: true,
      updatedBy: 'seed-script',
    });
    console.log('✓ ClosingCta seeded.');
  } else {
    console.log('• ClosingCta already exists. Skipped.');
  }

  // 6. Testimonials (no placeholder testimonials — only log if empty)
  if ((await Testimonial.countDocuments()) === 0) {
    console.log('• Testimonials collection is empty (no placeholders seeded; add real testimonials in /admin/testimonials).');
  } else {
    console.log('• Testimonials already exist. Skipped.');
  }

  // 7. SiteSettings (singleton, insert only if empty)
  if ((await SiteSettings.countDocuments()) === 0) {
    await SiteSettings.create({
      id: 'main-site-settings',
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
      updatedBy: 'seed-script',
    });
    console.log('✓ SiteSettings seeded.');
  } else {
    console.log('• SiteSettings already exists. Skipped.');
  }

  // 8. Migrate existing Project documents by adding missing case-study fields only
  const existingProjects = await Project.find().lean();
  let migratedCount = 0;
  for (let i = 0; i < existingProjects.length; i++) {
    const p = existingProjects[i];
    const patch = {};
    if (p.status === undefined) patch.status = 'Live';
    if (p.overview === undefined) patch.overview = p.description || '';
    if (p.problem === undefined) patch.problem = '';
    if (p.whatIBuilt === undefined) patch.whatIBuilt = '';
    if (p.result === undefined) patch.result = '';
    if (p.diagramSvg === undefined) patch.diagramSvg = '';
    if (p.order === undefined) patch.order = i + 1;
    if (p.isPublished === undefined) patch.isPublished = true;

    if (Object.keys(patch).length > 0) {
      await Project.updateOne({ _id: p._id }, { $set: patch });
      migratedCount++;
    }
  }
  console.log(`✓ Projects checked (${existingProjects.length} total, ${migratedCount} migrated with missing case-study fields).`);

  console.log('✨ Seed & migration complete.');
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed script error:', err);
  process.exit(1);
});

