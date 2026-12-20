import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { auth } from '@/auth';
import { getAuthenticatedUser } from '@/lib/auth';
import { AdminUser } from '@/lib/auth-guard';
import { checkMutationRateLimit } from '@/lib/rate-limit-api';

export function jsonSuccess<T>(data: T, status: number = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(error: string, status: number = 400) {
  return NextResponse.json({ success: false, error }, { status });
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  return forwarded ? forwarded.split(',')[0].trim() : 'unknown';
}

/**
 * Verifies admin session server-side for API route handlers.
 * Returns 401 when unauthenticated, 403 when authenticated but not the authorized admin.
 */
export async function requireAdminApi(): Promise<
  { admin: AdminUser; errorResponse?: never } | { admin?: never; errorResponse: NextResponse }
> {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  let sessionEmail: string | null = null;
  let sessionName: string | null | undefined = null;
  let sessionImage: string | null | undefined = null;

  try {
    const session = await auth();
    if (session?.user?.email) {
      sessionEmail = session.user.email.trim().toLowerCase();
      sessionName = session.user.name;
      sessionImage = session.user.image;
    }
  } catch {
    // Fallback to legacy session
  }

  if (!sessionEmail) {
    try {
      const legacy = await getAuthenticatedUser();
      if (legacy?.email) {
        sessionEmail = legacy.email.trim().toLowerCase();
        sessionName = 'Mohammed Khizer Shaikh';
      }
    } catch {
      // Ignore
    }
  }

  if (!sessionEmail) {
    return { errorResponse: jsonError('Unauthorized: Authentication required', 401) };
  }

  if (!adminEmail || sessionEmail !== adminEmail) {
    return { errorResponse: jsonError('Forbidden: Administrator privileges required', 403) };
  }

  return {
    admin: {
      email: sessionEmail,
      name: sessionName,
      image: sessionImage,
      isAdmin: true,
    },
  };
}

export function enforceMutationRateLimit(req: NextRequest): NextResponse | null {
  const rl = checkMutationRateLimit(req);
  if (rl.limited) {
    return NextResponse.json(
      { success: false, error: 'Too many requests. Please slow down.' },
      {
        status: 429,
        headers: { 'Retry-After': String(rl.retryAfterSeconds ?? 60) },
      }
    );
  }
  return null;
}

export function handleCmsApiError(err: unknown): NextResponse {
  if (err instanceof SyntaxError) {
    return jsonError('Invalid JSON request body', 400);
  }
  if (err instanceof ZodError) {
    const firstIssue = err.issues[0];
    const path = firstIssue?.path?.length ? `${firstIssue.path.join('.')}: ` : '';
    return jsonError(`${path}${firstIssue?.message || 'Validation failed'}`, 400);
  }
  if (err && typeof err === 'object' && 'code' in err && (err as { code?: number }).code === 11000) {
    return jsonError('A record with this identifier already exists', 409);
  }
  console.error('CMS API error:', err);
  return jsonError('Internal server error', 500);
}

export function buildIdFilter(idOrMongoId: string) {
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrMongoId);
  return isObjectId ? { $or: [{ _id: idOrMongoId }, { id: idOrMongoId }] } : { id: idOrMongoId };
}

