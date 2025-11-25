'use client'

import { Box, Container } from '@mui/material'
import Image from 'next/image'
import React from 'react'

import Tiles from './Tiles'

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'white',
        pt: 5,
        mt: { md: 5 },
        position: 'relative',
      }}
    >
      <Container maxWidth="lg" sx={{ pt: 5, position: 'relative' }}>
        <Box sx={{ position: 'relative', pt: 1 }}>
          <Box
            component={Image}
            src="/images/people.png"
            alt="people"
            width={560}
            height={200}
            sx={{
              position: 'absolute',
              bottom: '-2px',
              right: 0,
              display: { xs: 'none', md: 'block' },
            }}
          />
          <Box
            component={Image}
            src="/images/GIFs/mushroom.gif"
            alt="mushroom"
            width={70}
            height={70}
            sx={{
              position: 'absolute',
              bottom: '-2px',
              right: 0,
              display: { xs: 'block', md: 'none' },
            }}
          />
          <Box
            component={Image}
            src="/images/GIFs/mushroom2.gif"
            alt="mushroom2"
            width={70}
            height={70}
            sx={{
              position: 'absolute',
              bottom: '-2px',
              left: '150px',
              display: { xs: 'block', md: 'none' },
            }}
          />
          <Box
            component={Image}
            src="/images/roger.png"
            alt="roger"
            width={70}
            height={70}
            sx={{
              position: 'absolute',
              bottom: '-2px',
              left: '80px',
            }}
          />
          <Box
            component={Image}
            src="/images/mary.png"
            alt="mary"
            width={70}
            height={70}
            sx={{
              position: 'absolute',
              bottom: '-2px',
              left: 0,
            }}
          />
        </Box>
      </Container>
      <Tiles />
    </Box>
  )
}
