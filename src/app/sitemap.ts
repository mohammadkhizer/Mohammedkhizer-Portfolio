import { MetadataRoute } from 'next';
import { BASE_URL } from '@/lib/identity';
import { CANONICAL_PROJECTS, resolveProjectSlug } from '@/lib/projects-catalog';
import { getProjects } from '@/lib/db';

const baseUrl = BASE_URL;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/skills`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/experience`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.7,
    },
  ];

  const projectSlugSet = new Set<string>(Object.keys(CANONICAL_PROJECTS));
  try {
    const dbProjects = await getProjects(50, 0);
    for (const p of dbProjects) {
      const slug = resolveProjectSlug({ id: p.id, title: p.title });
      if (slug) projectSlugSet.add(slug);
    }
  } catch {
    // Fallback to canonical project slugs when DB is unavailable during static build
  }

  const projectRoutes: MetadataRoute.Sitemap = Array.from(projectSlugSet).map((slug) => ({
    url: `${baseUrl}/projects/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [...staticRoutes, ...projectRoutes];
}
