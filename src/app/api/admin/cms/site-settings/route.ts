import { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import SiteSettings from '@/models/SiteSettings';
import { DEFAULT_SITE_SETTINGS, revalidatePortfolio } from '@/lib/cms';
import { SiteSettingsSchema } from '@/lib/validations/cms';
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
    const doc = await SiteSettings.findOne().lean();
    return jsonSuccess(doc || DEFAULT_SITE_SETTINGS);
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
    const parsed = SiteSettingsSchema.parse(body);

    await dbConnect();
    const data = {
      id: 'main-site-settings',
      metaTitle: sanitizeText(parsed.metaTitle),
      metaDescription: sanitizeText(parsed.metaDescription),
      footerBio: sanitizeText(parsed.footerBio),
      contactEmail: parsed.contactEmail.trim(),
      contactPhone: sanitizeText(parsed.contactPhone),
      socialLinks: {
        github: (parsed.socialLinks.github || '').trim(),
        linkedin: (parsed.socialLinks.linkedin || '').trim(),
        instagram: (parsed.socialLinks.instagram || '').trim(),
        twitter: (parsed.socialLinks.twitter || '').trim(),
      },
      isPublished: parsed.isPublished,
      updatedBy: admin.email,
    };

    const updated = await SiteSettings.findOneAndUpdate(
      { id: 'main-site-settings' },
      { $set: data },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    await logAuditAction('UPDATE_SITE_SETTINGS', admin.email, { fields: Object.keys(data) }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess(updated);
  } catch (err) {
    return handleCmsApiError(err);
  }
}

