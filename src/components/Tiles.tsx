'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

export default function Tiles() {
  return (
    <Box
      sx={{
        height: '148px',
        backgroundImage: 'url(/images/OmegaSector-thick.png)',
        backgroundRepeat: 'repeat-x',
        zIndex: 9,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Typography
        sx={{
          fontSize: '14px',
          color: '#fff',
          background: '#332200',
          fontWeight: 'bold',
          textShadow: '0px -1px 0px rgba(0, 0, 0, 0.6)',
          fontStyle: 'italic',
          textAlign: 'center',
          boxShadow: '0px 1px 0px rgba(255, 255, 255, 0.15)',
          borderRadius: '2px',
          border: '1px solid #221111',
          padding: '3px',
          width: '60%',
          opacity: 0.9,
        }}
      >
        Copyright © 2020-2024 Sean Huang.
        <br />
        All images and other content related to MapleStory are owned by Nexon
        Corporation.
      </Typography>
    </Box>
  )
}
