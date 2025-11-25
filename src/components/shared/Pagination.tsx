'use client'

import { Box, Pagination as MuiPagination } from '@mui/material'
import React from 'react'

interface PaginationProps {
  pagination: {
    total_pages: number
    current_page: number
    has_pre: boolean
    has_next: boolean
  }
  onChange: (page: number) => void
}

export default function Pagination({ pagination, onChange }: PaginationProps) {
  const handleChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    onChange(value)
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
      <MuiPagination
        count={pagination.total_pages}
        page={pagination.current_page}
        onChange={handleChange}
        color="primary"
        showFirstButton
        showLastButton
      />
    </Box>
  )
}
