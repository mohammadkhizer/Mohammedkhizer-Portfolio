import { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Testimonial from '@/models/Testimonial';
import { revalidatePortfolio } from '@/lib/cms';
import { TestimonialSchema, TestimonialUpdateSchema } from '@/lib/validations/cms';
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
    const doc = await Testimonial.findOne(buildIdFilter(id)).lean();
    if (!doc) return jsonError('Testimonial not found', 404);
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
    const parsed = partial ? TestimonialUpdateSchema.parse(body) : TestimonialSchema.parse(body);

    await dbConnect();
    const update: Record<string, unknown> = { updatedBy: admin.email };
    if (parsed.clientName !== undefined) update.clientName = sanitizeText(parsed.clientName);
    if (parsed.role !== undefined) update.role = sanitizeText(parsed.role);
    if (parsed.business !== undefined) update.business = sanitizeText(parsed.business);
    if (parsed.clientTitle !== undefined || parsed.role !== undefined || parsed.business !== undefined) {
      const r = parsed.role !== undefined ? sanitizeText(parsed.role) : undefined;
      const b = parsed.business !== undefined ? sanitizeText(parsed.business) : undefined;
      const computed = r && b ? `${r}, ${b}` : r || b;
      update.clientTitle = sanitizeText(parsed.clientTitle) || computed;
    }
    if (parsed.testimonialText !== undefined) update.testimonialText = sanitizeText(parsed.testimonialText);
    if (parsed.clientImageUrl !== undefined) update.clientImageUrl = parsed.clientImageUrl.trim();
    if (parsed.rating !== undefined) update.rating = parsed.rating;
    if (parsed.order !== undefined) update.order = parsed.order;
    if (parsed.isPublished !== undefined) update.isPublished = parsed.isPublished;

    const updated = await Testimonial.findOneAndUpdate(
      buildIdFilter(id),
      { $set: update },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) return jsonError('Testimonial not found', 404);

    await logAuditAction('UPDATE_TESTIMONIAL', admin.email, { id, fields: Object.keys(update) }, getClientIp(req), req.headers.get('user-agent') || '');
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
    const deleted = await Testimonial.findOneAndDelete(buildIdFilter(id)).lean();
    if (!deleted) return jsonError('Testimonial not found', 404);

    await logAuditAction('DELETE_TESTIMONIAL', admin.email, { id }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess({ deleted: true, id });
  } catch (err) {
    return handleCmsApiError(err);
  }
}

