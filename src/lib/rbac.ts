import { auth } from '@clerk/nextjs/server';

export const APP_ROLES = ['founder_admin', 'team_member', 'instructor', 'student'] as const;
export type AppRole = (typeof APP_ROLES)[number];

export const FOUNDER_ONLY_ROLES: readonly AppRole[] = ['founder_admin'];
export const OPERATIONS_ROLES: readonly AppRole[] = ['founder_admin', 'team_member'];
export const CONTENT_STAFF_ROLES: readonly AppRole[] = [
  'founder_admin',
  'team_member',
  'instructor',
];

export interface AuthContext {
  userId: string;
  role: AppRole;
}

function isAppRole(value: unknown): value is AppRole {
  return typeof value === 'string' && (APP_ROLES as readonly string[]).includes(value);
}

function extractRoleFromClaims(sessionClaims: unknown): AppRole | null {
  if (!sessionClaims || typeof sessionClaims !== 'object') return null;
  const claims = sessionClaims as Record<string, unknown>;

  const direct = claims.role;
  if (isAppRole(direct)) return direct;

  const metadata = claims.metadata as Record<string, unknown> | undefined;
  if (metadata && isAppRole(metadata.role)) return metadata.role;

  const publicMetadata = claims.publicMetadata as Record<string, unknown> | undefined;
  if (publicMetadata && isAppRole(publicMetadata.role)) return publicMetadata.role;

  const publicMetadataSnake = claims.public_metadata as Record<string, unknown> | undefined;
  if (publicMetadataSnake && isAppRole(publicMetadataSnake.role)) return publicMetadataSnake.role;

  return null;
}

export async function getAuthContext(): Promise<AuthContext | null> {
  const { userId, sessionClaims } = await auth();
  if (!userId) return null;

  const founderUserId = process.env.ADMIN_USER_ID?.trim();
  if (founderUserId && userId === founderUserId) {
    return { userId, role: 'founder_admin' };
  }

  const claimRole = extractRoleFromClaims(sessionClaims);
  return {
    userId,
    role: claimRole ?? 'student',
  };
}

export async function hasRole(allowedRoles: readonly AppRole[]): Promise<boolean> {
  const ctx = await getAuthContext();
  if (!ctx) return false;
  return allowedRoles.includes(ctx.role);
}

export async function isFounderAdmin(): Promise<boolean> {
  return hasRole(FOUNDER_ONLY_ROLES);
}

export async function isStaffUser(): Promise<boolean> {
  return hasRole(CONTENT_STAFF_ROLES);
}

export async function requireRole(allowedRoles: readonly AppRole[]): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx) {
    throw new Error('Unauthorized');
  }
  if (!allowedRoles.includes(ctx.role)) {
    throw new Error('Forbidden');
  }
  return ctx;
}
