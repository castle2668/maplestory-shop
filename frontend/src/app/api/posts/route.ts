import { NextResponse } from 'next/server'

import { getLatestPosts } from '@/lib/mdx'

export async function GET() {
  const posts = getLatestPosts(4)
  return NextResponse.json(posts)
}
