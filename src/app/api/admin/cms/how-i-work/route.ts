import { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import HowIWork from '@/models/HowIWork';
import { DEFAULT_HOW_I_WORK, revalidatePortfolio } from '@/lib/cms';
import { HowIWorkSchema } from '@/lib/validations/cms';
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
    const doc = await HowIWork.findOne().lean();
    return jsonSuccess(doc || DEFAULT_HOW_I_WORK);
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
    const parsed = HowIWorkSchema.parse(body);

    await dbConnect();
    const data = {
      id: 'main-how-i-work',
      steps: parsed.steps.map((s, idx) => ({
        stepNumber: sanitizeText(s.stepNumber || String(idx + 1).padStart(2, '0')),
        title: sanitizeText(s.title),
        description: sanitizeText(s.description),
        order: s.order ?? idx + 1,
        isPublished: s.isPublished !== false,
      })),
      communicationLine: sanitizeText(parsed.communicationLine),
      isPublished: parsed.isPublished,
      updatedBy: admin.email,
    };

    const updated = await HowIWork.findOneAndUpdate(
      { id: 'main-how-i-work' },
      { $set: data },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    await logAuditAction('UPDATE_HOW_I_WORK', admin.email, { stepCount: data.steps.length }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess(updated);
  } catch (err) {
    return handleCmsApiError(err);
  }
}

