import { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import HomeHero from '@/models/HomeHero';
import { DEFAULT_HOME_HERO, revalidatePortfolio } from '@/lib/cms';
import { HomeHeroSchema } from '@/lib/validations/cms';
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
    const doc = await HomeHero.findOne().lean();
    return jsonSuccess(doc || DEFAULT_HOME_HERO);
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
    const parsed = HomeHeroSchema.parse(body);

    await dbConnect();
    const data = {
      id: 'main-hero',
      tagline: sanitizeText(parsed.tagline),
      subtitle: sanitizeText(parsed.subtitle),
      primaryButtonText: sanitizeText(parsed.primaryButtonText),
      primaryButtonUrl: parsed.primaryButtonUrl.trim(),
      secondaryButtonText: sanitizeText(parsed.secondaryButtonText),
      secondaryButtonUrl: parsed.secondaryButtonUrl.trim(),
      cvDownloadUrl: (parsed.cvDownloadUrl || '').trim(),
      stats: parsed.stats.map((s) => ({
        label: sanitizeText(s.label),
        value: sanitizeText(s.value),
        visible: s.visible !== false,
      })),
      isPublished: parsed.isPublished,
      updatedBy: admin.email,
    };

    const updated = await HomeHero.findOneAndUpdate(
      { id: 'main-hero' },
      { $set: data },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    await logAuditAction('UPDATE_HOME_HERO', admin.email, { fields: Object.keys(data) }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess(updated);
  } catch (err) {
    return handleCmsApiError(err);
  }
}

