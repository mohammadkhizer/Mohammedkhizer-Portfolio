import { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import AboutHero from '@/models/AboutHero';
import { DEFAULT_ABOUT_HERO, revalidatePortfolio } from '@/lib/cms';
import { AboutHeroSchema } from '@/lib/validations/cms';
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
    const doc = await AboutHero.findOne().lean();
    return jsonSuccess(doc || DEFAULT_ABOUT_HERO);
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
    const parsed = AboutHeroSchema.parse(body);

    await dbConnect();
    const data = {
      id: 'main-about-hero',
      pillText: sanitizeText(parsed.pillText),
      headline: sanitizeText(parsed.headline),
      headlineHighlight: sanitizeText(parsed.headlineHighlight),
      subline: sanitizeText(parsed.subline),
      chips: parsed.chips.map((c) => sanitizeText(c)).filter(Boolean),
      primaryButtonText: sanitizeText(parsed.primaryButtonText),
      primaryButtonUrl: parsed.primaryButtonUrl.trim(),
      secondaryButtonText: sanitizeText(parsed.secondaryButtonText),
      secondaryButtonUrl: parsed.secondaryButtonUrl.trim(),
      isPublished: parsed.isPublished,
      updatedBy: admin.email,
    };

    const updated = await AboutHero.findOneAndUpdate(
      { id: 'main-about-hero' },
      { $set: data },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    await logAuditAction('UPDATE_ABOUT_HERO', admin.email, { fields: Object.keys(data) }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess(updated);
  } catch (err) {
    return handleCmsApiError(err);
  }
}

