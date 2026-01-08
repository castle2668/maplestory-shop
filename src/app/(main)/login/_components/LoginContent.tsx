'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import { useRouter } from 'next/navigation'
import { FormEvent, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useAuth } from '@/contexts/AuthContext'
import { useGlobal } from '@/contexts/GlobalContext'
import { adminSignIn } from '@/lib/firebase/auth'

export default function LoginContent() {
  const { t } = useTranslation()
  const router = useRouter()
  const { updateMessage } = useGlobal()
  const { user, loading } = useAuth()
  const [formData, setFormData] = useState({ username: '', password: '' })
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
      // 直接在客戶端使用 Firebase Auth 登入
      // Token 會自動由 Firebase Auth 管理，API 請求時會自動取得
      await adminSignIn(formData.username, formData.password)
      updateMessage(t('LOGIN.SUCCESS'), 'success')
      // AuthContext 會自動偵測到登入狀態變化，useEffect 會處理重定向
    } catch (error: any) {
      updateMessage(error.message || t('LOGIN.ERROR'), 'danger')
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
            label={t('LOGIN.USERNAME')}
            type="email"
            value={formData.username}
            onChange={e =>
              setFormData({ ...formData, username: e.target.value })
            }
            placeholder="Email address"
            required
            autoFocus
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label={t('LOGIN.PASSWORD')}
            type="password"
            value={formData.password}
            onChange={e =>
              setFormData({ ...formData, password: e.target.value })
            }
            onKeyDown={e => {
              if (e.key === 'Enter' && !isSubmitting) {
                e.preventDefault()
                handleSignin(e as unknown as FormEvent)
              }
            }}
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
              {isSubmitting ? t('LOGIN.SUBMITTING') : t('LOGIN.SUBMIT')}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  )
}
