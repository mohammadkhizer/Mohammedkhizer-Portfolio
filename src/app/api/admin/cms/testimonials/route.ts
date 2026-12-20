import { NextRequest } from 'next/server';
import crypto from 'crypto';
import dbConnect from '@/lib/mongodb';
import Testimonial from '@/models/Testimonial';
import { revalidatePortfolio } from '@/lib/cms';
import { TestimonialSchema } from '@/lib/validations/cms';
import { sanitizeText } from '@/lib/sanitize';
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
    const docs = await Testimonial.find().sort({ order: 1, createdAt: -1 }).lean();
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
    const parsed = TestimonialSchema.parse(body);

    await dbConnect();
    const testimonialId = parsed.id || `testimonial-${crypto.randomBytes(4).toString('hex')}`;
    const role = sanitizeText(parsed.role);
    const business = sanitizeText(parsed.business);
    const clientTitle = sanitizeText(parsed.clientTitle) || (role && business ? `${role}, ${business}` : role || business);

    const count = await Testimonial.countDocuments();
    const created = await Testimonial.create({
      id: testimonialId,
      clientName: sanitizeText(parsed.clientName),
      clientTitle,
      role,
      business,
      testimonialText: sanitizeText(parsed.testimonialText),
      clientImageUrl: (parsed.clientImageUrl || '').trim(),
      rating: parsed.rating,
      order: parsed.order ?? count + 1,
      isPublished: parsed.isPublished,
      updatedBy: admin.email,
    });

    await logAuditAction('CREATE_TESTIMONIAL', admin.email, { id: testimonialId, clientName: created.clientName }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess(created.toObject(), 201);
  } catch (err) {
    return handleCmsApiError(err);
  }
}

