'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { FormEvent, useEffect, useState } from 'react'

import { useAuth } from '@/contexts/AuthContext'
import { useGlobal } from '@/contexts/GlobalContext'

export default function Login() {
  const router = useRouter()
  const { updateMessage } = useGlobal()
  const { user, loading } = useAuth()
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 如果已經登入，重定向到 admin 頁面
  useEffect(() => {
    if (!loading && user) {
      router.push('/admin/products')
    }
  }, [user, loading, router])

  const handleSignin = async (e: FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      })

      if (result?.error) {
        updateMessage(result.error || '登入失敗', 'danger')
      } else if (result?.ok) {
        updateMessage('登入成功', 'success')
        // NextAuth 會自動更新 session，AuthContext 會偵測到變化
        router.push('/admin/products')
      }
    } catch (error: any) {
      updateMessage(error.message || '登入失敗', 'danger')
    } finally {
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
          component="form"
          onSubmit={handleSignin}
          sx={{
            borderRadius: '5px',
            backgroundColor: 'rgba(255, 255, 255, 0.65)',
            p: { xs: 2, sm: 4 },
            maxWidth: { xs: '330px', sm: '500px' },
            mx: 'auto',
          }}
        >
          <Box
            sx={{
              backgroundImage: 'url(/images/MapleStory.svg)',
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center center',
              height: { xs: 120, sm: 150 },
              textIndent: '101%',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              mb: 2,
            }}
          >
            MapleStory
          </Box>
          <TextField
            fullWidth
            label="帳號"
            type="email"
            value={formData.email}
            onChange={e => setFormData({ ...formData, email: e.target.value })}
            placeholder="Email address"
            required
            autoFocus
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="密碼"
            type="password"
            value={formData.password}
            onChange={e =>
              setFormData({ ...formData, password: e.target.value })
            }
            placeholder="Password"
            required
            sx={{ mb: 2 }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              disabled={isSubmitting}
            >
              {isSubmitting ? '登入中...' : '登入'}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  )
}
