'use client'

import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { createTheme } from '@mui/material/styles'
import * as React from 'react'

const theme = createTheme({
  palette: {
    primary: {
      main: '#c1170c',
    },
    secondary: {
      main: '#6c757d',
    },
  },
  typography: {
    fontFamily: 'inherit',
  },
})

export default function ThemeRegistry({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  )
}
