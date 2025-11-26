import Box from '@mui/material/Box'
import Image from 'next/image'

const Loading = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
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
  )
}

export default Loading
