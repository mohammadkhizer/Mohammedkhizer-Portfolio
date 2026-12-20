import { NextRequest } from 'next/server';
import crypto from 'crypto';
import dbConnect from '@/lib/mongodb';
import Service from '@/models/Service';
import { revalidatePortfolio } from '@/lib/cms';
import { ServiceSchema } from '@/lib/validations/cms';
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
    const docs = await Service.find().sort({ order: 1, createdAt: 1 }).lean();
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
    const parsed = ServiceSchema.parse(body);

    await dbConnect();
    const slugBase = parsed.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const serviceId = parsed.id || `${slugBase || 'service'}-${crypto.randomBytes(3).toString('hex')}`;

    const count = await Service.countDocuments();
    const created = await Service.create({
      id: serviceId,
      title: sanitizeText(parsed.title),
      shortDescription: sanitizeText(parsed.shortDescription || ''),
      bullets: parsed.bullets.map((b) => sanitizeText(b)).filter(Boolean),
      timeline: sanitizeText(parsed.timeline || ''),
      buttonText: sanitizeText(parsed.buttonText),
      buttonUrl: parsed.buttonUrl.trim(),
      order: parsed.order ?? count + 1,
      featured: parsed.featured,
      isPublished: parsed.isPublished,
      updatedBy: admin.email,
    });

    await logAuditAction('CREATE_SERVICE', admin.email, { id: serviceId, title: created.title }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess(created.toObject(), 201);
  } catch (err) {
    return handleCmsApiError(err);
  }
}

