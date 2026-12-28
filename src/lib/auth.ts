import { FOUNDER_ONLY_ROLES, getAuthContext, isFounderAdmin } from '@/lib/rbac';

export async function isAdmin(): Promise<boolean> {
  return isFounderAdmin();
}

export async function requireAdmin(): Promise<string> {
  const ctx = await getAuthContext();

  if (!ctx || !FOUNDER_ONLY_ROLES.includes(ctx.role)) {
    throw new Error('Unauthorized');
  }

  return ctx.userId;
}
