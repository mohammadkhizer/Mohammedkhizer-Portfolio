'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { ChevronDown, Download, Github, Instagram, Linkedin, Send } from 'lucide-react';
import Link from 'next/link';
import { PERSON_NAME, SECONDARY_ROLE, SOCIAL_LINKS } from '@/lib/identity';

// Static fallback values shown on first paint and used by crawlers.
// These are the SSR-visible values before the client-side API call resolves.
// Critical for GEO/SEO: without this, the <h1> is empty when crawlers visit.
const STATIC_NAME = PERSON_NAME;
const STATIC_TAGLINE = SECONDARY_ROLE;
// TODO_CONFIRM: Place Mohammed-Khizer-Shaikh-Resume.pdf in /public/ to enable the resume download button.
const LOCAL_RESUME_PATH = '/Mohammed-Khizer-Shaikh-Resume.pdf';

export function Hero({ hasResumePdf = false }: { hasResumePdf?: boolean }) {
  const [displayText, setDisplayText] = React.useState('');
  const fullText = STATIC_TAGLINE;

  const [profile, setProfile] = React.useState<any>(null);

  // Fetch live profile data (custom name) from the admin CMS
  React.useEffect(() => {
    fetch('/api/v1/profile')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.length > 0) {
          setProfile(data[0]);
        }
      })
      .catch((err) => console.error('Error fetching profile:', err));
  }, []);

  // Typewriter animation — runs on client only (displayText starts empty)
  React.useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      setDisplayText(fullText.slice(0, current));
      current++;
      if (current > fullText.length) clearInterval(interval);
    }, 50);
    return () => clearInterval(interval);
  }, [fullText]);

  const personName = profile?.fullName || STATIC_NAME;

  return (
    <section
      aria-label="Hero — Introduction"
      className="relative min-h-[90vh] flex items-center justify-center overflow-hidden py-20"
    >
      {/* Decorative background glows */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 md:w-96 md:h-96 bg-primary/10 rounded-full blur-[80px] md:blur-[120px] -z-10 animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 md:w-96 md:h-96 bg-accent/10 rounded-full blur-[80px] md:blur-[120px] -z-10 animate-pulse delay-700" />

      <div className="container mx-auto px-4 sm:px-6 text-center z-10">
        <div className="space-y-6 md:space-y-8 motion-safe:animate-fade-in-up">
          {/* Open for Opportunities badge linked to contact */}
          <div className="flex justify-center">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold tracking-wider uppercase border border-emerald-500/25 hover:bg-emerald-500/20 transition-colors"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              Open for Opportunities
            </Link>
          </div>

          {/*
           * H1 — Person's name + role for SEO/GEO heading hierarchy.
           */}
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-black tracking-tight leading-[1.1]">
            {personName.split(' ').slice(0, -1).join(' ')}{' '}
            <span className="text-primary">{personName.split(' ').slice(-1)}</span>
            <span className="sr-only"> — {STATIC_TAGLINE}</span>
          </h1>

          {/*
           * Typewriter tagline — client-rendered animation.
           */}
          <div
            className="text-lg md:text-2xl text-muted-foreground font-medium min-h-[5rem] sm:min-h-[4rem] md:min-h-[2rem] flex items-center justify-center"
            aria-live="polite"
            aria-label={`Role: ${STATIC_TAGLINE}`}
          >
            <p>
              {displayText || STATIC_TAGLINE}
              <span
                className="animate-blink inline-block w-1 h-6 md:h-8 bg-primary ml-1"
                aria-hidden="true"
              />
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
            <Button
              size="lg"
              className="w-full sm:w-auto px-10 rounded-full text-base md:text-lg font-bold shadow-lg shadow-primary/20"
              asChild
            >
              <Link href="/contact" className="flex items-center gap-2">
                <Send className="h-4 w-4" aria-hidden="true" />
                Get in Touch
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto px-10 rounded-full text-base md:text-lg font-bold"
              asChild
            >
              <Link href="/projects">View Projects</Link>
            </Button>
            {hasResumePdf && (
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto px-8 rounded-full text-base md:text-lg font-bold flex items-center gap-2"
                asChild
              >
                <a
                  href={LOCAL_RESUME_PATH}
                  download="Mohammed-Khizer-Shaikh-Resume.pdf"
                  aria-label="Download Mohammed Khizer Shaikh Resume as PDF"
                >
                  <Download className="h-5 w-5" aria-hidden="true" />
                  Resume
                </a>
              </Button>
            )}
          </div>

          {/* Social Proof near CTA */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noopener noreferrer me"
              className="p-2.5 rounded-full bg-secondary/50 border border-border/50 text-muted-foreground hover:text-primary hover:border-primary/30 transition-colors"
              aria-label="Mohammed Khizer Shaikh on GitHub"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer me"
              className="p-2.5 rounded-full bg-secondary/50 border border-border/50 text-muted-foreground hover:text-primary hover:border-primary/30 transition-colors"
              aria-label="Mohammed Khizer Shaikh on LinkedIn"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer me"
              className="p-2.5 rounded-full bg-secondary/50 border border-border/50 text-muted-foreground hover:text-primary hover:border-primary/30 transition-colors"
              aria-label="Mohammed Khizer Shaikh on Instagram"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Scroll-down indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce hidden md:block">
        <Link href="#about" aria-label="Scroll down to About section">
          <ChevronDown
            className="h-8 w-8 text-muted-foreground/50 hover:text-primary transition-colors"
            aria-hidden="true"
          />
        </Link>
      </div>
    </section>
  );
}
