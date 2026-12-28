import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { CONTENT_STAFF_ROLES, isStaffUser } from '@/lib/rbac';
import { postCreateSchema } from '@/lib/schemas';
import Post from '@/models/Post';

export async function GET() {
  try {
    await connectDB();
    const filter = (await isStaffUser()) ? {} : { published: true };
    const posts = await Post.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json(posts);
  } catch (error) {
    return apiError('Failed to fetch posts', 500, '/api/posts', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(CONTENT_STAFF_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, postCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const post = await Post.create(parsed.data);
    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    return apiError('Failed to create post', 500, '/api/posts', error);
  }
}
