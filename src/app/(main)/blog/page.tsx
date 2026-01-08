import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { Metadata } from 'next'

import Link from '@/components/shared/Link'
import { getAllPosts } from '@/lib/mdx'

export const metadata: Metadata = {
  title: '部落格',
  description: '楓之谷相關文章與攻略分享',
  openGraph: {
    title: '部落格 | MapleStory Shop',
    description: '楓之谷相關文章與攻略分享',
    images: [{ url: '/images/Banner/mobs.jpg' }],
  },
}

export default function BlogPage() {
  const posts = getAllPosts()

  return (
    <Box sx={{ py: 5 }}>
      <Container>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 600,
            mb: 4,
            pb: 2,
            display: 'inline-block',
            borderBottom: '3px solid #c1170c',
          }}
        >
          所有文章
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 3,
          }}
        >
          {posts.map(post => (
            <Card
              key={post.slug}
              component={Link}
              href={`/blog/${post.slug}`}
              sx={{
                p: 3,
                textDecoration: 'none',
                color: 'inherit',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.15)',
                },
              }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mb: 1, display: 'block' }}
              >
                {post.date}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                {post.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {post.description}
              </Typography>
            </Card>
          ))}
        </Box>

        {posts.length === 0 && (
          <Typography color="text.secondary">目前沒有文章</Typography>
        )}
      </Container>
    </Box>
  )
}
