import { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Service from '@/models/Service';
import { revalidatePortfolio } from '@/lib/cms';
import { ServiceSchema, ServiceUpdateSchema } from '@/lib/validations/cms';
import { sanitizeText } from '@/lib/sanitize';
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
    const doc = await Service.findOne(buildIdFilter(id)).lean();
    if (!doc) return jsonError('Service not found', 404);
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
    const parsed = partial ? ServiceUpdateSchema.parse(body) : ServiceSchema.parse(body);

    await dbConnect();
    const update: Record<string, unknown> = { updatedBy: admin.email };
    if (parsed.title !== undefined) update.title = sanitizeText(parsed.title);
    if (parsed.shortDescription !== undefined) update.shortDescription = sanitizeText(parsed.shortDescription);
    if (parsed.bullets !== undefined) update.bullets = parsed.bullets.map((b) => sanitizeText(b)).filter(Boolean);
    if (parsed.timeline !== undefined) update.timeline = sanitizeText(parsed.timeline);
    if (parsed.buttonText !== undefined) update.buttonText = sanitizeText(parsed.buttonText);
    if (parsed.buttonUrl !== undefined) update.buttonUrl = parsed.buttonUrl.trim();
    if (parsed.order !== undefined) update.order = parsed.order;
    if (parsed.featured !== undefined) update.featured = parsed.featured;
    if (parsed.isPublished !== undefined) update.isPublished = parsed.isPublished;

    const updated = await Service.findOneAndUpdate(
      buildIdFilter(id),
      { $set: update },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) return jsonError('Service not found', 404);

    await logAuditAction('UPDATE_SERVICE', admin.email, { id, fields: Object.keys(update) }, getClientIp(req), req.headers.get('user-agent') || '');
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
    const deleted = await Service.findOneAndDelete(buildIdFilter(id)).lean();
    if (!deleted) return jsonError('Service not found', 404);

    await logAuditAction('DELETE_SERVICE', admin.email, { id }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess({ deleted: true, id });
  } catch (err) {
    return handleCmsApiError(err);
  }
}

