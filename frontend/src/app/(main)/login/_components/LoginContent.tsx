'use client'

import GoogleIcon from '@mui/icons-material/Google'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import { useAuth } from '@/contexts/AuthContext'
import { useGlobal } from '@/contexts/GlobalContext'

export default function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { updateMessage } = useGlobal()
  const { user, loading, loginWithGoogle } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const callbackUrl = searchParams.get('callbackUrl') || '/'

  // 如果已經登入，重定向
  useEffect(() => {
    if (!loading && user) {
      // 管理員導向後台，一般會員導向 callbackUrl
      if (user.role === 'ADMIN') {
        router.push('/admin/products')
      } else {
        router.push(callbackUrl)
      }
    }
  }, [user, loading, router, callbackUrl])

  const handleGoogleLogin = async () => {
    setIsSubmitting(true)
    try {
      await loginWithGoogle()
    } catch {
      updateMessage('Google 登入失敗', 'danger')
      setIsSubmitting(false)
    }
  }

  // 載入中或已登入時不顯示表單
  if (loading || user) {
    return null
  }

  return (
    <Box
      sx={{
        backgroundImage: 'url(/images/Banner/hana.png)',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center center',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pt: { xs: 15, md: 0 },
      }}
    >
      <Container maxWidth="sm">
        <Paper
          sx={{
            borderRadius: '5px',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            p: { xs: 3, sm: 5 },
            maxWidth: { xs: '330px', sm: '450px' },
            mx: 'auto',
            textAlign: 'center',
          }}
        >
          <Box
            sx={{
              backgroundImage: 'url(/images/MapleStory.svg)',
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center center',
              height: { xs: 100, sm: 130 },
              textIndent: '101%',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              mb: 3,
            }}
          >
            MapleStory
          </Box>

          <Typography variant="h6" sx={{ mb: 1, fontWeight: 500 }}>
            歡迎來到楓之谷商城
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            登入後即可使用購物車與結帳功能
          </Typography>

          {/* Google 登入按鈕 */}
          <Button
            fullWidth
            variant="contained"
            size="large"
            startIcon={<GoogleIcon />}
            onClick={handleGoogleLogin}
            disabled={isSubmitting}
            sx={{
              py: 1.5,
              fontSize: '1rem',
              backgroundColor: '#4285F4',
              '&:hover': { backgroundColor: '#357ABD' },
            }}
          >
            {isSubmitting ? '登入中...' : '使用 Google 帳號登入'}
          </Button>
        </Paper>
      </Container>
    </Box>
  )
}
