'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'

const NotFound = () => {
  const { t } = useTranslation()

  return (
    <Container>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          textAlign: 'center',
          gap: 3,
        }}
      >
        <Typography
          variant="h1"
          sx={{
            fontSize: { xs: '6rem', sm: '8rem' },
            fontWeight: 700,
            color: 'primary.main',
          }}
        >
          404
        </Typography>
        <Typography variant="h5" color="text.secondary">
          {t('ERROR.PAGE_NOT_FOUND')}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {t('ERROR.PAGE_NOT_FOUND_DESC')}
        </Typography>
        <Button
          component={Link}
          href="/"
          variant="contained"
          size="large"
          sx={{ px: 4 }}
        >
          {t('NAV.HOME')}
        </Button>
      </Box>
    </Container>
  )
}

export default NotFound
