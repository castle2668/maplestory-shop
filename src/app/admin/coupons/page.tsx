'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import { useEffect, useState } from 'react'

import Pagination from '@/components/shared/Pagination'
import { useGlobal } from '@/contexts/GlobalContext'
import {
  apiAdminAddCoupon,
  apiAdminDeleteCoupon,
  apiAdminGetCoupon,
  apiAdminUpdateCoupon,
} from '@/lib/api'

export default function AdminCoupons() {
  const { updateLoading, updateMessage } = useGlobal()
  const [coupons, setCoupons] = useState<any[]>([])
  const [pagination, setPagination] = useState<any>(null)
  const [open, setOpen] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [currentCoupon, setCurrentCoupon] = useState<any>({
    title: '',
    code: '',
    percent: 0,
    due_date: '',
    is_enabled: true,
  })

  useEffect(() => {
    getCoupons(1)
  }, [])

  const getCoupons = async (page = 1) => {
    try {
      updateLoading(true)
      const response = await apiAdminGetCoupon(page)
      setCoupons(response.data.coupons)
      setPagination(response.data.pagination)
    } catch (error) {
      updateMessage('取得優惠券列表失敗', 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const handleOpen = (edit: boolean, coupon?: any) => {
    setIsEdit(edit)
    if (edit && coupon) {
      setCurrentCoupon(coupon)
    } else {
      setCurrentCoupon({
        title: '',
        code: '',
        percent: 0,
        due_date: '',
        is_enabled: true,
      })
    }
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  const handleSubmit = async () => {
    try {
      updateLoading(true)
      if (isEdit) {
        await apiAdminUpdateCoupon(currentCoupon.id, { data: currentCoupon })
        updateMessage('優惠券更新成功', 'success')
      } else {
        await apiAdminAddCoupon({ data: currentCoupon })
        updateMessage('優惠券建立成功', 'success')
      }
      handleClose()
      getCoupons(pagination?.current_page || 1)
    } catch (error) {
      updateMessage('操作失敗', 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此優惠券嗎？')) return
    try {
      updateLoading(true)
      await apiAdminDeleteCoupon(id)
      updateMessage('優惠券刪除成功', 'success')
      getCoupons(pagination?.current_page || 1)
    } catch (error) {
      updateMessage('刪除失敗', 'danger')
    } finally {
      updateLoading(false)
    }
  }

  return (
    <Container sx={{ py: 5 }}>
      <Box sx={{ textAlign: 'right', mb: 3 }}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => handleOpen(false)}
        >
          建立新優惠券
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>標題</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>優惠碼</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>折扣</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>到期日</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>狀態</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>編輯</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {coupons.map(coupon => (
              <TableRow key={coupon.id}>
                <TableCell>{coupon.title}</TableCell>
                <TableCell>{coupon.code}</TableCell>
                <TableCell>{coupon.percent}%</TableCell>
                <TableCell>
                  {new Date(coupon.due_date * 1000).toLocaleDateString('zh-TW')}
                </TableCell>
                <TableCell>
                  <Chip
                    label={coupon.is_enabled ? '啟用' : '未啟用'}
                    color={coupon.is_enabled ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleOpen(true, coupon)}
                    >
                      編輯
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      onClick={() => handleDelete(coupon.id)}
                    >
                      刪除
                    </Button>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {pagination && (
        <Pagination
          pagination={pagination}
          onChange={page => getCoupons(page)}
        />
      )}

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{isEdit ? '編輯優惠券' : '建立新優惠券'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="標題"
            value={currentCoupon.title}
            onChange={e =>
              setCurrentCoupon({ ...currentCoupon, title: e.target.value })
            }
            sx={{ mb: 2, mt: 2 }}
          />
          <TextField
            fullWidth
            label="優惠碼"
            value={currentCoupon.code}
            onChange={e =>
              setCurrentCoupon({ ...currentCoupon, code: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="折扣 (%)"
            type="number"
            value={currentCoupon.percent}
            onChange={e =>
              setCurrentCoupon({
                ...currentCoupon,
                percent: Number(e.target.value),
              })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="到期日"
            type="datetime-local"
            value={
              currentCoupon.due_date
                ? (() => {
                    // 將 UTC timestamp 轉換為本地時間字串
                    const date = new Date(currentCoupon.due_date * 1000)
                    const year = date.getFullYear()
                    const month = String(date.getMonth() + 1).padStart(2, '0')
                    const day = String(date.getDate()).padStart(2, '0')
                    const hours = String(date.getHours()).padStart(2, '0')
                    const minutes = String(date.getMinutes()).padStart(2, '0')
                    return `${year}-${month}-${day}T${hours}:${minutes}`
                  })()
                : ''
            }
            onChange={e => {
              // datetime-local 輸入的是本地時間字串 (例如: "2024-12-31T23:59")
              // new Date() 會自動將本地時間轉換為 UTC timestamp
              // 我們需要儲存 UTC timestamp (秒)
              const localDate = new Date(e.target.value)
              // 轉換為 UTC timestamp (秒)
              const utcTimestamp = Math.floor(localDate.getTime() / 1000)
              setCurrentCoupon({
                ...currentCoupon,
                due_date: utcTimestamp,
              })
            }}
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>取消</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {isEdit ? '更新' : '建立'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}
