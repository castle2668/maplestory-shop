'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import { usePathname, useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'

import { useGlobal } from '@/contexts/GlobalContext'
import { apiSignin } from '@/lib/api'

export default function Login() {
  const router = useRouter()
  const pathname = usePathname()
  const { updateMessage } = useGlobal()
  const [user, setUser] = useState({ username: '', password: '' })

  const handleSignin = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const response = await apiSignin(user)
      if (response.data.success) {
        const { token, expired } = response.data
        document.cookie = `hexToken=${token}; expires=${new Date(expired)}`
        if (pathname !== '/admin/products') {
          router.push('/admin/products')
        }
        updateMessage(response.data.message, 'success')
      } else {
        updateMessage(response.data.message, 'danger')
      }
    } catch {
      updateMessage('登入失敗', 'danger')
    }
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
            value={user.username}
            onChange={e => setUser({ ...user, username: e.target.value })}
            placeholder="Email address"
            required
            autoFocus
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="密碼"
            type="password"
            value={user.password}
            onChange={e => setUser({ ...user, password: e.target.value })}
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
            >
              登入
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  )
}
