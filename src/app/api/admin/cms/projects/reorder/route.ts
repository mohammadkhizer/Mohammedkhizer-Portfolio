import { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Project from '@/models/Project';
import { revalidatePortfolio } from '@/lib/cms';
import { ReorderSchema } from '@/lib/validations/cms';
import { logAuditAction } from '@/lib/auth-guard';
import {
  requireAdminApi,
  enforceMutationRateLimit,
  jsonSuccess,
  handleCmsApiError,
  buildIdFilter,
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
    await Promise.all(
      orderedIds.map((id, index) =>
        Project.findOneAndUpdate(buildIdFilter(id), {
          $set: { order: index + 1, updatedBy: admin.email },
        })
      )
    );

    const docs = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
    await logAuditAction('REORDER_PROJECTS', admin.email, { count: orderedIds.length }, getClientIp(req), req.headers.get('user-agent') || '');
    await revalidatePortfolio();

    return jsonSuccess(docs);
  } catch (err) {
    return handleCmsApiError(err);
  }
}

