import { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Project from '@/models/Project';
import { revalidatePortfolio } from '@/lib/cms';
import { ProjectSchema, ProjectUpdateSchema } from '@/lib/validations/cms';
import { sanitizeText, sanitizeSvg } from '@/lib/sanitize';
import { logAuditAction } from '@/lib/auth-guard';
import {
  requireAdminApi,
  enforceMutationRateLimit,
  jsonSuccess,
  jsonError,
  handleCmsApiError,
  buildIdFilter,
  getClientIp,
} from '@/lib/cms-api';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    await dbConnect();
    const doc = await Project.findOne(buildIdFilter(id)).lean();
    if (!doc) return jsonError('Project not found', 404);
    return jsonSuccess(doc);
  } catch (err) {
    return handleCmsApiError(err);
  }
}

async function handleUpdate(
  req: NextRequest,
  params: Promise<{ id: string }>,
  partial: boolean
) {
  const { admin, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const rlError = enforceMutationRateLimit(req);
  if (rlError) return rlError;

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = partial ? ProjectUpdateSchema.parse(body) : ProjectSchema.parse(body);

    await dbConnect();
    const update: Record<string, unknown> = { updatedBy: admin.email };
    if (parsed.title !== undefined) update.title = sanitizeText(parsed.title);
    if (parsed.overview !== undefined) {
      update.overview = sanitizeText(parsed.overview);
      if (parsed.description === undefined) {
        update.description = sanitizeText(parsed.overview);
      }
    }
    if (parsed.description !== undefined) update.description = sanitizeText(parsed.description);
    if (parsed.status !== undefined) update.status = parsed.status;
    if (parsed.problem !== undefined) update.problem = sanitizeText(parsed.problem);
    if (parsed.whatIBuilt !== undefined) update.whatIBuilt = sanitizeText(parsed.whatIBuilt);
    if (parsed.result !== undefined) update.result = sanitizeText(parsed.result);
    if (parsed.skillIds !== undefined) update.skillIds = parsed.skillIds.map((s) => sanitizeText(s)).filter(Boolean);
    if (parsed.categorySlug !== undefined) update.categorySlug = sanitizeText(parsed.categorySlug);
    if (parsed.liveDemoUrl !== undefined) update.liveDemoUrl = parsed.liveDemoUrl.trim();
    if (parsed.githubRepoUrl !== undefined) update.githubRepoUrl = parsed.githubRepoUrl.trim();
    if (parsed.projectImageUrl !== undefined) update.projectImageUrl = parsed.projectImageUrl.trim();
    if (parsed.diagramSvg !== undefined) update.diagramSvg = sanitizeSvg(parsed.diagramSvg);
    if (parsed.architectureDiagram !== undefined) {
      update.architectureDiagram = parsed.architectureDiagram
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
    }
    if (parsed.order !== undefined) update.order = parsed.order;
    if (parsed.isPublished !== undefined) update.isPublished = parsed.isPublished;

    const updated = await Project.findOneAndUpdate(
      buildIdFilter(id),
      { $set: update },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) return jsonError('Project not found', 404);

    await logAuditAction('UPDATE_PROJECT', admin.email, { id, fields: Object.keys(update) }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess(updated);
  } catch (err) {
    return handleCmsApiError(err);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return handleUpdate(req, params, false);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return handleUpdate(req, params, true);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { admin, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const rlError = enforceMutationRateLimit(req);
  if (rlError) return rlError;

  try {
    const { id } = await params;
    await dbConnect();
    const deleted = await Project.findOneAndDelete(buildIdFilter(id)).lean();
    if (!deleted) return jsonError('Project not found', 404);

    await logAuditAction('DELETE_PROJECT', admin.email, { id }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess({ deleted: true, id });
  } catch (err) {
    return handleCmsApiError(err);
  }
}

