import type { Metadata } from 'next';
import './globals.css';

import { GlobalLayoutWrapper } from '@/components/GlobalLayoutWrapper';
import Script from 'next/script';
import { Inter } from 'next/font/google';
import {
  BASE_URL,
  CANONICAL_BIO,
  COMTRACK_URL,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  PERSON_NAME,
  PRIMARY_ROLE,
  PROFILE_IMAGE_URL,
  SECONDARY_ROLE,
  SOCIAL_LINKS,
} from '@/lib/identity';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const baseUrl = BASE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  icons: {
    icon: '/favicon.ico',
  },
  title: {
    default: 'Mohammed Khizer Shaikh — Full-Stack Developer in Ahmedabad',
    template: '%s | Mohammed Khizer Shaikh',
  },
  description: CANONICAL_BIO,
  keywords: [
    '3rd Year CSE Student',
    'Shaikh Mohammed Khizer',
    'M. khizer',
    'Mohammed Khizer Shaikh',
    'Mo. khizer',
    'Mohammed Khizer',
    'Shaikh M. khizer',
    'Khizer Shaikh',
    'Shaikh Mo. khizer',
    'Khizer shaikh',
    'Shaikh Khizer',
    'Khizer',
    'Full-Stack Developer',
    'Full-Stack Developer & AI/ML Enthusiast',
    'AI/ML Enthusiast',
    'Web Development',
    'React Developer',
    'Next.js Developer',
    'Next.js Developer India',
    'React Developer Ahmedabad',
    'MongoDB Developer',
    'Python Developer',
    'Python Developer Gujarat',
    'Django Developer',
    'TypeScript Developer',
    'Computer Networking',
    'Comtrack Infotech',
    'Portfolio',
    'Ahmedabad Developer',
    'Gujarat Developer',
    'B.Tech in Computer Science and Engineering, SVGU',
    'Full Stack Developer Portfolio',
  ],
  authors: [{ name: PERSON_NAME, url: baseUrl }],
  creator: PERSON_NAME,
  publisher: PERSON_NAME,
  verification: {
    google: 'be3bbb85635a85f3',
  },
  // Absolute canonical — prevents sub-page duplication at root level
  alternates: {
    canonical: baseUrl,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: baseUrl,
    title: `${PERSON_NAME} — ${SECONDARY_ROLE}`,
    description: CANONICAL_BIO,
    siteName: `${PERSON_NAME} Portfolio`,
    images: [
      {
        // Points to Next.js dynamic OG image route (src/app/opengraph-image.tsx)
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: `${PERSON_NAME} — ${SECONDARY_ROLE}`,
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${PERSON_NAME} — ${SECONDARY_ROLE}`,
    description: CANONICAL_BIO,
    creator: '@mkhizershaikh',
    images: ['/opengraph-image'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // ── Structured Data: @graph with Person + WebSite + ProfilePage ──────────────
  // Using @graph pattern for entity disambiguation — the gold standard for AI
  // knowledge graph recognition. Each entity has a stable @id so schemas across
  // all pages can cross-reference with { "@id": ".../#person" } instead of
  // repeating all person data, reducing ambiguity for LLM retrievers.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${baseUrl}/#person`,
        name: 'Mohammed Khizer Shaikh',
        alternateName: [
          'MK',
          'Mohammad Khizer',
          'Mohammed Khizer',
          'Shaikh Mohammed Khizer',
          'M. khizer',
          'Mohammed Khizer Shaikh',
          'Mo. khizer',
          'Shaikh M. khizer',
          'Khizer Shaikh',
          'Shaikh Mo. khizer',
          'Khizer shaikh',
          'Shaikh Khizer',
          'Khizer'
        ],
        url: baseUrl,
        image: {
          '@type': 'ImageObject',
          url: PROFILE_IMAGE_URL,
          description: `${PERSON_NAME} — ${SECONDARY_ROLE}`,
        },
        jobTitle: PRIMARY_ROLE,
        description: CANONICAL_BIO,
        email: CONTACT_EMAIL,
        telephone: CONTACT_PHONE,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Ahmedabad',
          addressRegion: 'Gujarat',
          addressCountry: 'IN',
        },
        worksFor: {
          '@type': 'Organization',
          name: 'Comtrack Infotech',
          url: COMTRACK_URL,
        },
        // alumniOf enables AI systems to place this person in an educational context
        alumniOf: [
          {
            '@type': 'EducationalOrganization',
            name: 'Sumandeep Vidyapeeth General University',
            alternateName: 'SVGU',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Ahmedabad',
              addressRegion: 'Gujarat',
              addressCountry: 'IN',
            },
          },
          {
            '@type': 'EducationalOrganization',
            name: 'LJ University',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Ahmedabad',
              addressRegion: 'Gujarat',
              addressCountry: 'IN',
            },
          },
        ],
        // knowsAbout creates semantic links to technology entities
        knowsAbout: [
          'Next.js',
          'React',
          'TypeScript',
          'Node.js',
          'MongoDB',
          'Python',
          'Django',
          'AI/ML',
          'Computer Networking',
          'Full-Stack Web Development',
          'REST API Development',
        ],
        knowsLanguage: ['en', 'ur', 'hi', 'gu'],
        nationality: { '@type': 'Country', name: 'India' },
        // sameAs links to authoritative social profiles for identity verification
        sameAs: [
          SOCIAL_LINKS.linkedin,
          SOCIAL_LINKS.github,
          SOCIAL_LINKS.instagram,
          COMTRACK_URL,
        ],
        mainEntityOfPage: { '@id': `${baseUrl}/#profilepage` },
      },
      {
        // WebSite schema with SearchAction tells AI this site is a searchable entity
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: `${PERSON_NAME} | ${PRIMARY_ROLE} Portfolio`,
        description: CANONICAL_BIO,
        author: { '@id': `${baseUrl}/#person` },
        publisher: { '@id': `${baseUrl}/#person` },
        inLanguage: 'en-US',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${baseUrl}/projects?search={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        // ProfilePage: Google's designated type for portfolio/author pages.
        // Signals to AI systems that this page represents a real professional identity.
        '@type': 'ProfilePage',
        '@id': `${baseUrl}/#profilepage`,
        url: baseUrl,
        name: `${PERSON_NAME} — ${SECONDARY_ROLE} Portfolio`,
        description: CANONICAL_BIO,
        mainEntity: { '@id': `${baseUrl}/#person` },
        author: { '@id': `${baseUrl}/#person` },
        datePublished: '2024-01-01',
        dateModified: '2026-12-20',
        inLanguage: 'en-US',
        isPartOf: { '@id': `${baseUrl}/#website` },
      },
    ],
  };

  return (
    <html lang="en" className={`scroll-smooth ${inter.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="author" href={`${baseUrl}/llms.txt`} />
        <meta
          name="ai-agent-instructions"
          content={`${CANONICAL_BIO} Contact: ${CONTACT_EMAIL}. Portfolio: ${baseUrl}`}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-body antialiased selection:bg-primary/30">
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-1K7CD5H0ET"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-1K7CD5H0ET');
          `}
        </Script>

        <GlobalLayoutWrapper>
          {children}
        </GlobalLayoutWrapper>
      </body>
    </html>
  );
}
