'use client'

import Box from '@mui/material/Box'
import Pagination from '@mui/material/Pagination'
import React from 'react'

interface PaginationProps {
  pagination: {
    total_pages: number
    current_page: number
    has_pre: boolean
    has_next: boolean
  }
  onChange: (_page: number) => void
}

const CustomPagination = ({ pagination, onChange }: PaginationProps) => {
  const handleChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    onChange(value)
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
      <Pagination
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

export default CustomPagination
