import { NextResponse } from 'next/server';

import { getAllPostsFromNotion } from '@/services/events';
import { getErrorMessage } from '@/utils/get-error-message';

export const dynamic = 'force-static';
export const revalidate = 30;

export async function GET() {
  try {
    const allPosts = await getAllPostsFromNotion();
    return NextResponse.json({ posts: allPosts });
  } catch (e) {
    return NextResponse.json({ error: getErrorMessage(e) }, { status: 500 });
  }
}
