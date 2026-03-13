'use client'

import type { IPagination } from '@maplestory-shop/shared-types'
import Box from '@mui/material/Box'
import Pagination from '@mui/material/Pagination'
import React from 'react'

interface PaginationProps {
  pagination: IPagination
  onChange: (_page: number) => void
}

const CustomPagination = ({ pagination, onChange }: PaginationProps) => {
  const handleChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    onChange(value)
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
      <Pagination
        count={pagination.totalPages}
        page={pagination.page}
        onChange={handleChange}
        color="primary"
        showFirstButton
        showLastButton
      />
    </Box>
  )
}

export default CustomPagination
