import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MDXRemote } from 'next-mdx-remote/rsc'

import { getAllPosts, getPostBySlug } from '@/lib/mdx'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const posts = getAllPosts()
  return posts.map(post => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    return { title: '文章不存在' }
  }

  return {
    title: post.title,
    description: post.description,
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  return (
    <Box sx={{ py: 5 }}>
      <Container maxWidth="md">
        <Link href="/blog" style={{ textDecoration: 'none' }}>
          <Button variant="text" sx={{ mb: 3 }}>
            ← 返回文章列表
          </Button>
        </Link>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', mb: 1 }}
        >
          {post.date}
        </Typography>

        <Typography
          variant="h3"
          sx={{
            fontWeight: 600,
            mb: 2,
          }}
        >
          {post.title}
        </Typography>

        <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4 }}>
          {post.description}
        </Typography>

        <Box
          sx={{
            '& h1': { typography: 'h4', fontWeight: 600, mt: 4, mb: 2 },
            '& h2': { typography: 'h5', fontWeight: 600, mt: 3, mb: 2 },
            '& h3': { typography: 'h6', fontWeight: 600, mt: 2, mb: 1 },
            '& p': { typography: 'body1', mb: 2, lineHeight: 1.8 },
            '& ul, & ol': { pl: 3, mb: 2 },
            '& li': { mb: 1 },
            '& code': {
              backgroundColor: '#f5f5f5',
              padding: '2px 6px',
              borderRadius: '4px',
              fontFamily: 'monospace',
            },
            '& pre': {
              backgroundColor: '#f5f5f5',
              padding: 2,
              borderRadius: '8px',
              overflow: 'auto',
              mb: 2,
            },
            '& hr': {
              my: 4,
              border: 'none',
              borderTop: '1px solid #e0e0e0',
            },
          }}
        >
          <MDXRemote source={post.content} />
        </Box>

        <Box sx={{ mt: 6, pt: 4, borderTop: '1px solid #e0e0e0' }}>
          <Link href="/blog" style={{ textDecoration: 'none' }}>
            <Button variant="outlined">← 返回文章列表</Button>
          </Link>
        </Box>
      </Container>
    </Box>
  )
}
