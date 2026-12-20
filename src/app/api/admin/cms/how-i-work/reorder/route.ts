import { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import HowIWork from '@/models/HowIWork';
import { revalidatePortfolio } from '@/lib/cms';
import { ReorderSchema } from '@/lib/validations/cms';
import { logAuditAction } from '@/lib/auth-guard';
import {
  requireAdminApi,
  enforceMutationRateLimit,
  jsonSuccess,
  jsonError,
  handleCmsApiError,
  getClientIp,
} from '@/lib/cms-api';

export async function PATCH(req: NextRequest) {
  const { admin, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const rlError = enforceMutationRateLimit(req);
  if (rlError) return rlError;

  try {
    const body = await req.json();
    const { orderedIds } = ReorderSchema.parse(body);

    await dbConnect();
    const doc = await HowIWork.findOne({ id: 'main-how-i-work' });
    if (!doc) {
      return jsonError('Process steps document not found', 404);
    }

    const stepMap = new Map<string, any>();
    for (const step of doc.steps || []) {
      stepMap.set(String(step.stepNumber), step);
    }

    const reordered = orderedIds
      .map((id, index) => {
        const found = stepMap.get(id);
        if (!found) return null;
        return {
          stepNumber: found.stepNumber,
          title: found.title,
          description: found.description,
          order: index + 1,
          isPublished: found.isPublished !== false,
        };
      })
      .filter(Boolean);

    if (reordered.length === 0) {
      return jsonError('No matching steps found for reorder', 400);
    }

    doc.steps = reordered as any;
    doc.updatedBy = admin.email;
    await doc.save();

    await logAuditAction('REORDER_HOW_I_WORK', admin.email, { count: reordered.length }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess(doc.toObject());
  } catch (err) {
    return handleCmsApiError(err);
  }
}

