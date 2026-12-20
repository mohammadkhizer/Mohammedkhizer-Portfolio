
import fs from "fs";
import path from "path";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Code2, Award, Briefcase, Sparkles, Send, Github, Linkedin, Instagram } from "lucide-react";
import { Skills, type Skill } from "@/components/Skills";
import { Projects, type Project } from "@/components/Projects";
import { Experience, type ExperienceItem, type EducationItem } from "@/components/Experience";
import { Achievements, type AchievementItem } from "@/components/Achievements";
import { Testimonials, type Testimonial } from "@/components/Testimonials";
import { FAQSection, type FAQItem } from "@/components/FAQSection";
import { getProjects, getSkills, getExperience, getEducation, getTestimonials, getUserProfile, getAchievements } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { CANONICAL_BIO, DEGREE_NAME, SOCIAL_LINKS } from "@/lib/identity";

const HOMEPAGE_FAQ_ITEMS: FAQItem[] = [
  {
    question: "Who is Mohammed Khizer Shaikh?",
    answer:
      `${CANONICAL_BIO} He is a 3rd-year student pursuing ${DEGREE_NAME} (Sumandeep Vidyapeeth General University) and holds a Diploma in Computer Engineering (AI & ML) from LJ University.`,
  },
  {
    question: "What does Mohammed Khizer Shaikh specialise in?",
    answer:
      "Mohammed Khizer Shaikh specialises in full-stack web development using Next.js, React, TypeScript, Node.js, Python, Django, and MongoDB, with a background in AI/ML and computer networking. He builds responsive web applications, REST APIs, and business management dashboards.",
  },
  {
    question: "Is Mohammed Khizer Shaikh available for freelance projects / jobs?",
    answer:
      "Yes, Mohammed Khizer Shaikh is open for freelance web development projects, full-stack software engineering jobs, and technical collaborations. You can contact him directly via the contact form, email at work.mkhizer@gmail.com, or phone/WhatsApp at +91 9510865651.",
  },
  {
    question: "Where is Mohammed Khizer Shaikh based?",
    answer:
      "Mohammed Khizer Shaikh is based in Ahmedabad, Gujarat, India, and is available for local, hybrid, and remote software development work.",
  },
  {
    question: "What has Mohammed Khizer Shaikh built?",
    answer:
      "Mohammed Khizer Shaikh has built the Fashion Studio Inventory & Billing System (Next.js, TypeScript, Firebase), the Tech Kurukshetra public event platform (techkurukshetra.in, built with Next.js, TypeScript, and MongoDB), and Campus Hub (Next.js, TypeScript, MongoDB, Redis, LiveKit).",
  },
];

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const hasResumePdf = fs.existsSync(
    path.join(process.cwd(), "public", "Mohammed-Khizer-Shaikh-Resume.pdf")
  );
  const [rawProjects, rawSkills, rawExperience, rawEducation, rawTestimonials, rawProfile, rawAchievements] = await Promise.all([
    getProjects(),
    getSkills(),
    getExperience(),
    getEducation(),
    getTestimonials(),
    getUserProfile(),
    getAchievements(),
  ]);

  const profileData = rawProfile ? {
    fullName: rawProfile.fullName,
    tagline: rawProfile.tagline,
    professionalSummary: rawProfile.professionalSummary,
    introductionSummary: rawProfile.introductionSummary,
    cvDownloadUrl: rawProfile.cvDownloadUrl,
    // Stats counter fields — editable via Admin > Profile
    yearsOfExperience: rawProfile.yearsOfExperience ?? 2,
    projectsCount: rawProfile.projectsCount ?? 10,
    certificationsCount: rawProfile.certificationsCount ?? 8,
    skillsCount: rawProfile.skillsCount ?? 15,
  } : null;


  // Serialize to plain objects that are safe to pass to client components
  const skills: Skill[] = rawSkills.map((s: any) => ({
    id: String(s._id || s.id),
    name: s.name,
    category: s.category,
    proficiency: s.proficiency,
  }));

  const projects: Project[] = rawProjects.map((p: any) => ({
    id: String(p._id || p.id),
    title: p.title,
    description: p.description,
    projectImageUrl: p.projectImageUrl,
    liveDemoUrl: p.liveDemoUrl,
    githubRepoUrl: p.githubRepoUrl,
    skillIds: p.skillIds,
    categorySlug: p.categorySlug,
    createdAt: p.createdAt,
  }));

  const experience: ExperienceItem[] = rawExperience.map((e: any) => ({
    id: String(e._id || e.id),
    jobTitle: e.jobTitle,
    companyName: e.companyName,
    startDate: e.startDate,
    endDate: e.endDate,
    description: e.description,
  }));

  const education: EducationItem[] = rawEducation.map((e: any) => ({
    id: String(e._id || e.id),
    degree: e.degree,
    institutionName: e.institutionName,
    startDate: e.startDate,
    endDate: e.endDate,
    description: e.description,
  }));

  const testimonials: Testimonial[] = rawTestimonials.map((t: any) => ({
    id: String(t._id || t.id),
    clientName: t.clientName,
    clientTitle: t.clientTitle,
    clientImageUrl: t.clientImageUrl,
    testimonialText: t.testimonialText,
    rating: t.rating,
  }));

  const achievements: AchievementItem[] = rawAchievements.map((a: any) => ({
    id: a.id || String(a._id),
    title: a.title,
    issuer: a.issuer,
    date: a.date,
    description: a.description,
    images: a.images || [],
  }));

  return (
    <main className="overflow-x-hidden">
      <Hero hasResumePdf={hasResumePdf} />
      
      <div className="container mx-auto px-4 sm:px-6 space-y-16 md:space-y-32 pb-24">
        {/* Stats Bar Section — Only real/verified counts */}
        <section aria-label="Key professional metrics" className="pt-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {profileData?.yearsOfExperience !== undefined && (
              <Card className="glass border-border/40 bg-secondary/5">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-xl text-primary shrink-0">
                    <Briefcase className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-2xl md:text-3xl font-black tracking-tight text-primary">
                      {profileData.yearsOfExperience}+
                    </p>
                    <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-widest font-bold">Years Experience</p>
                  </div>
                </CardContent>
              </Card>
            )}
            <Card className="glass border-border/40 bg-secondary/5">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-accent/10 rounded-xl text-accent shrink-0">
                  <Code2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-2xl md:text-3xl font-black tracking-tight text-accent">
                    {projects.length || profileData?.projectsCount || 3}
                  </p>
                  <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-widest font-bold">Projects Built</p>
                </div>
              </CardContent>
            </Card>
            {achievements.length > 0 && (
              <Card className="glass border-border/40 bg-secondary/5">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-xl text-primary shrink-0">
                    <Award className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-2xl md:text-3xl font-black tracking-tight text-primary">
                      {achievements.length}
                    </p>
                    <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-widest font-bold">Achievements</p>
                  </div>
                </CardContent>
              </Card>
            )}
            <Card className="glass border-border/40 bg-secondary/5">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-accent/10 rounded-xl text-accent shrink-0">
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-2xl md:text-3xl font-black tracking-tight text-accent">
                    {skills.length || profileData?.skillsCount || 10}
                  </p>
                  <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-widest font-bold">Tech Stack Entities</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* About Section */}
        <section className="space-y-8 md:space-y-12">
          <About isPreview={true} profileData={profileData} />
          <div className="flex justify-center px-4">
            <Button asChild variant="outline" className="w-full sm:w-auto rounded-full h-12 px-8">
              <Link href="/about" className="flex items-center justify-center gap-2">
                More About Me <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>

        {/* Skills Section */}
        <section className="space-y-8 md:space-y-12">
          <Skills isPreview={true} initialData={skills} />
          <div className="flex justify-center px-4">
            <Button asChild variant="outline" className="w-full sm:w-auto rounded-full h-12 px-8">
              <Link href="/skills" className="flex items-center justify-center gap-2">
                Full Tech Stack <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>

        {/* Projects Section */}
        <section className="space-y-8 md:space-y-12">
          <Projects isPreview={true} initialData={projects} />
          <div className="flex justify-center px-4">
            <Button asChild variant="outline" className="w-full sm:w-auto rounded-full h-12 px-8">
              <Link href="/projects" className="flex items-center justify-center gap-2">
                All Portfolio Projects <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>

        {/* Experience & Education Section */}
        <section className="space-y-8 md:space-y-12">
          <Experience isPreview={true} initialExperiences={experience} initialEducation={education} />
          <div className="flex justify-center px-4">
            <Button asChild variant="outline" className="w-full sm:w-auto rounded-full h-12 px-8">
              <Link href="/experience" className="flex items-center justify-center gap-2">
                Career Timeline <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>

        {/* Achievements Preview Section */}
        {achievements.length > 0 && (
          <section className="space-y-8 md:space-y-12">
            <Achievements isPreview={true} initialData={achievements} />
          </section>
        )}

        {/* Testimonials Section */}
        <section className="space-y-8 md:space-y-12">
          <Testimonials isPreview={true} initialData={testimonials} />
        </section>

        {/* FAQ Section — AEO Direct Answers + FAQPage JSON-LD */}
        <FAQSection
          title="Frequently Asked Questions"
          items={HOMEPAGE_FAQ_ITEMS}
          includeSchema={true}
        />

        {/* Contact CTA Section — Essential Internal Linking for Conversion & GEO */}
        <section id="contact" aria-labelledby="cta-heading" className="py-12 border-t border-border/20">
          <div className="glass border border-border/40 rounded-3xl p-8 md:p-12 text-center space-y-6 max-w-4xl mx-auto">
            <h2 id="cta-heading" className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Let&apos;s Build Something <span className="text-primary">Exceptional</span> Together
            </h2>
            <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              If you are seeking a dedicated full-stack developer who bridges the gap between clean, performant frontend user interfaces and robust, scalable backend APIs, let&apos;s connect and discuss your project.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Button asChild size="lg" className="rounded-full px-8 font-bold shadow-lg shadow-primary/20 h-12">
                <Link href="/contact" className="flex items-center gap-2">
                  Get in Touch <Send className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <div className="flex items-center gap-2">
                <a
                  href={SOCIAL_LINKS.github}
                  target="_blank"
                  rel="noopener noreferrer me"
                  className="p-3 rounded-full bg-secondary/50 border border-border/50 text-muted-foreground hover:text-primary transition-colors"
                  aria-label="GitHub"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={SOCIAL_LINKS.linkedin}
                  target="_blank"
                  rel="noopener noreferrer me"
                  className="p-3 rounded-full bg-secondary/50 border border-border/50 text-muted-foreground hover:text-primary transition-colors"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer me"
                  className="p-3 rounded-full bg-secondary/50 border border-border/50 text-muted-foreground hover:text-primary transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
