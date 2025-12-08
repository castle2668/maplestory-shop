'use client'

import Backdrop from '@mui/material/Backdrop'
import Box from '@mui/material/Box'
import Image from 'next/image'

import { useGlobal } from '@/contexts/GlobalContext'

const LoadingOverlay = () => {
  const { state } = useGlobal()

  return (
    <Backdrop
      sx={{
        color: '#fff',
        zIndex: theme => theme.zIndex.modal + 1,
      }}
      open={state.isLoading}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Image
          src="/images/GIFs/KingSlime.gif"
          alt="Loading"
          width={200}
          height={200}
          style={{ objectFit: 'contain' }}
          unoptimized
          loading="eager"
        />
      </Box>
    </Backdrop>
  )
}

export default LoadingOverlay
