import { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import ClosingCta from '@/models/ClosingCta';
import { DEFAULT_CLOSING_CTA, revalidatePortfolio } from '@/lib/cms';
import { ClosingCtaSchema } from '@/lib/validations/cms';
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
    const doc = await ClosingCta.findOne().lean();
    return jsonSuccess(doc || DEFAULT_CLOSING_CTA);
  } catch (err) {
    return handleCmsApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  const { admin, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const rlError = enforceMutationRateLimit(req);
  if (rlError) return rlError;

  try {
    const body = await req.json();
    const parsed = ClosingCtaSchema.parse(body);

    await dbConnect();
    const data = {
      id: 'main-closing-cta',
      heading: sanitizeText(parsed.heading),
      description: sanitizeText(parsed.description || ''),
      buttonText: sanitizeText(parsed.buttonText),
      buttonUrl: parsed.buttonUrl.trim(),
      statusBadgeText: sanitizeText(parsed.statusBadgeText || ''),
      showStatusBadge: parsed.showStatusBadge,
      isPublished: parsed.isPublished,
      updatedBy: admin.email,
    };

    const updated = await ClosingCta.findOneAndUpdate(
      { id: 'main-closing-cta' },
      { $set: data },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    await logAuditAction('UPDATE_CLOSING_CTA', admin.email, { fields: Object.keys(data) }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess(updated);
  } catch (err) {
    return handleCmsApiError(err);
  }
}

