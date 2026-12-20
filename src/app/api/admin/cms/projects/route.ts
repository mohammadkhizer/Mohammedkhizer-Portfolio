import { NextRequest } from 'next/server';
import crypto from 'crypto';
import dbConnect from '@/lib/mongodb';
import Project from '@/models/Project';
import { revalidatePortfolio } from '@/lib/cms';
import { ProjectSchema } from '@/lib/validations/cms';
import { sanitizeText, sanitizeSvg } from '@/lib/sanitize';
import { logAuditAction } from '@/lib/auth-guard';
import {
  requireAdminApi,
  enforceMutationRateLimit,
  jsonSuccess,
  handleCmsApiError,
  getClientIp,
} from '@/lib/cms-api';

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    await dbConnect();
    const docs = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
    return jsonSuccess(docs);
  } catch (err) {
    return handleCmsApiError(err);
  }
}

export async function POST(req: NextRequest) {
  const { admin, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const rlError = enforceMutationRateLimit(req);
  if (rlError) return rlError;

  try {
    const body = await req.json();
    const parsed = ProjectSchema.parse(body);

    await dbConnect();
    const slugBase = parsed.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const projectId = parsed.id || `${slugBase || 'project'}-${crypto.randomBytes(3).toString('hex')}`;

    const sanitizedDiagram = parsed.architectureDiagram
      ? {
          title: sanitizeText(parsed.architectureDiagram.title || 'How the system is structured'),
          caption: sanitizeText(parsed.architectureDiagram.caption || ''),
          nodes: parsed.architectureDiagram.nodes.map((n) => ({
            id: sanitizeText(n.id),
            label: sanitizeText(n.label),
            sublabel: sanitizeText(n.sublabel || ''),
            tech: sanitizeText(n.tech || ''),
          })),
          arrows: parsed.architectureDiagram.arrows.map((a) => ({
            from: sanitizeText(a.from),
            to: sanitizeText(a.to),
          })),
        }
      : null;

    const count = await Project.countDocuments();
    const created = await Project.create({
      id: projectId,
      title: sanitizeText(parsed.title),
      description: sanitizeText(parsed.description || parsed.overview),
      status: parsed.status,
      overview: sanitizeText(parsed.overview),
      problem: sanitizeText(parsed.problem || ''),
      whatIBuilt: sanitizeText(parsed.whatIBuilt || ''),
      result: sanitizeText(parsed.result || ''),
      skillIds: parsed.skillIds.map((s) => sanitizeText(s)).filter(Boolean),
      categorySlug: sanitizeText(parsed.categorySlug || ''),
      liveDemoUrl: (parsed.liveDemoUrl || '#').trim(),
      githubRepoUrl: (parsed.githubRepoUrl || '#').trim(),
      projectImageUrl: (parsed.projectImageUrl || '').trim(),
      diagramSvg: sanitizeSvg(parsed.diagramSvg || ''),
      architectureDiagram: sanitizedDiagram,
      order: parsed.order ?? count + 1,
      isPublished: parsed.isPublished,
      updatedBy: admin.email,
    });

    await logAuditAction('CREATE_PROJECT', admin.email, { id: projectId, title: created.title }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess(created.toObject(), 201);
  } catch (err) {
    return handleCmsApiError(err);
  }
}

