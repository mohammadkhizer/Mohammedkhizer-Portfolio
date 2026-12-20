import { About } from '@/components/About';
import { FAQSection } from '@/components/FAQSection';
import { Achievements, type AchievementItem } from "@/components/Achievements";
import { Metadata } from 'next';
import { getUserProfile, getAchievements } from '@/lib/db';

import { BASE_URL, CANONICAL_BIO, DEGREE_NAME, PERSON_NAME, SECONDARY_ROLE } from '@/lib/identity';

const baseUrl = BASE_URL;

// Entity-rich title and description — includes real technology names and location
// for knowledge graph alignment and AI extraction
export const metadata: Metadata = {
  title: `About ${PERSON_NAME} — ${SECONDARY_ROLE}`,
  description: CANONICAL_BIO,
  alternates: {
    canonical: `${baseUrl}/about`,
  },
  openGraph: {
    title: `About ${PERSON_NAME} — ${SECONDARY_ROLE}`,
    description: CANONICAL_BIO,
    url: `${baseUrl}/about`,
  },
};

export const dynamic = 'force-dynamic';

// FAQ content — Answer-first structure for AI citation and Google AI Overviews
const FAQ_ITEMS = [
  {
    question: 'Who is Mohammed Khizer Shaikh?',
    answer:
      `${CANONICAL_BIO} He is pursuing ${DEGREE_NAME} (Sumandeep Vidyapeeth General University) and holds a Diploma in Computer Engineering (AI & ML) from LJ University.`,
  },
  {
    question: 'What technologies does Mohammed Khizer Shaikh specialize in?',
    answer:
      'Mohammed Khizer Shaikh specializes in Next.js, React, TypeScript, Node.js, MongoDB, Python, and Django for full-stack web development, alongside AI/ML and computer networking. He also has professional experience from a Python Developer internship at Way to Web.',
  },
  {
    question: 'Is Mohammed Khizer Shaikh available for freelance projects?',
    answer:
      'Yes, Mohammed Khizer Shaikh is open to freelance web development projects, full-time opportunities, and technical collaborations. He can be reached at work.mkhizer@gmail.com or via the contact form on this website.',
  },
  {
    question: 'Where did Mohammed Khizer Shaikh study?',
    answer:
      `Mohammed Khizer Shaikh is currently pursuing ${DEGREE_NAME} (Sumandeep Vidyapeeth General University) in Ahmedabad, Gujarat, India, and holds a Diploma in Computer Engineering (AI & ML) from LJ University, Ahmedabad.`,
  },
  {
    question: 'What kind of projects has Mohammed Khizer Shaikh built?',
    answer:
      'Mohammed Khizer Shaikh has built the Fashion Studio Inventory & Billing System, the Tech Kurukshetra public event platform (techkurukshetra.in), and Campus Hub, as well as full-stack web apps and Django backends.',
  },
];

export default async function AboutPage() {
  const [rawProfile, rawAchievements] = await Promise.all([
    getUserProfile(),
    getAchievements(),
  ]);

  const profileData = rawProfile
    ? {
        fullName: rawProfile.fullName,
        tagline: rawProfile.tagline,
        professionalSummary: rawProfile.professionalSummary,
        introductionSummary: rawProfile.introductionSummary,
        cvDownloadUrl: rawProfile.cvDownloadUrl,
        yearsOfExperience: rawProfile.yearsOfExperience ?? 2,
        projectsCount: rawProfile.projectsCount ?? 10,
        certificationsCount: rawProfile.certificationsCount ?? 8,
        skillsCount: rawProfile.skillsCount ?? 15,
        studentYear: rawProfile.studentYear ?? "3rd",
      }
    : null;

  const achievements: AchievementItem[] = rawAchievements.map((a: any) => ({
    id: a.id || String(a._id),
    title: a.title,
    issuer: a.issuer,
    date: a.date,
    description: a.description,
    images: a.images || [],
  }));

  // WebPage + BreadcrumbList JSON-LD for this specific page.
  // Cross-references the Person entity defined in the root layout via @id.
  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${baseUrl}/about#webpage`,
        url: `${baseUrl}/about`,
        name: 'About Mohammed Khizer Shaikh — Full-Stack Developer & AI/ML Enthusiast',
        description:
          'Mohammed Khizer Shaikh is a Full-Stack Web Developer and AI/ML enthusiast from Ahmedabad, India, specializing in React, Next.js, Python, Django, and MongoDB.',
        inLanguage: 'en-US',
        isPartOf: { '@id': `${baseUrl}/#website` },
        author: { '@id': `${baseUrl}/#person` },
        about: { '@id': `${baseUrl}/#person` },
        dateModified: '2026-07-01',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${baseUrl}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'About',
            item: `${baseUrl}/about`,
          },
        ],
      },
    ],
  };

  return (
    <main className="py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
      />
      <About profileData={profileData} />
      <Achievements initialData={achievements} />
      <FAQSection
        title="Frequently Asked Questions About Mohammed Khizer Shaikh"
        items={FAQ_ITEMS}
      />
    </main>
  );
}
