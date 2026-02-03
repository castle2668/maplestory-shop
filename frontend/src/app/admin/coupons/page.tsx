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
import dayjs from 'dayjs'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import Pagination from '@/components/shared/Pagination'
import { useGlobal } from '@/contexts/GlobalContext'
import {
  apiAdminAddCoupon,
  apiAdminDeleteCoupon,
  apiAdminGetCoupon,
  apiAdminUpdateCoupon,
} from '@/lib/apiClient'

const AdminCoupons = () => {
  const { t } = useTranslation()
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

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const getCoupons = async (page = 1) => {
    try {
      updateLoading(true)
      const response = await apiAdminGetCoupon(page)
      setCoupons(response.data.coupons)
      setPagination(response.data.pagination)
    } catch (error) {
      updateMessage(t('ADMIN.COUPONS.FETCH_ERROR'), 'danger')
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
        updateMessage(t('ADMIN.COUPONS.UPDATE_SUCCESS'), 'success')
      } else {
        await apiAdminAddCoupon({ data: currentCoupon })
        updateMessage(t('ADMIN.COUPONS.CREATE_SUCCESS'), 'success')
      }
      handleClose()
      getCoupons(pagination?.current_page || 1)
    } catch (error) {
      updateMessage(t('ADMIN.COUPONS.OPERATION_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm(t('ADMIN.COUPONS.CONFIRM_DELETE'))) return
    try {
      updateLoading(true)
      await apiAdminDeleteCoupon(id)
      updateMessage(t('ADMIN.COUPONS.DELETE_SUCCESS'), 'success')
      getCoupons(pagination?.current_page || 1)
    } catch (error) {
      updateMessage(t('ADMIN.COUPONS.DELETE_ERROR'), 'danger')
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
          {t('ADMIN.COUPONS.CREATE_NEW')}
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.COUPONS.TITLE')}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.COUPONS.CODE')}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.COUPONS.DISCOUNT')}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.COUPONS.DUE_DATE')}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.COUPONS.STATUS')}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.COUPONS.EDIT')}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {coupons.map(coupon => (
              <TableRow key={coupon.id}>
                <TableCell>{coupon.title}</TableCell>
                <TableCell>{coupon.code}</TableCell>
                <TableCell>{coupon.percent}%</TableCell>
                <TableCell>
                  {coupon.due_date
                    ? dayjs(coupon.due_date).format('YYYY-MM-DD HH:mm:ss')
                    : '-'}
                </TableCell>
                <TableCell>
                  <Chip
                    label={
                      coupon.is_enabled
                        ? t('ADMIN.COUPONS.ENABLED')
                        : t('ADMIN.COUPONS.DISABLED')
                    }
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
                      {t('ADMIN.COUPONS.EDIT')}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      onClick={() => handleDelete(coupon.id)}
                    >
                      {t('ADMIN.COUPONS.DELETE')}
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
        <DialogTitle>
          {isEdit
            ? t('ADMIN.COUPONS.EDIT_COUPON')
            : t('ADMIN.COUPONS.CREATE_NEW')}
        </DialogTitle>
        <DialogContent>
          <TextField
            id="title"
            fullWidth
            label={t('ADMIN.COUPONS.TITLE')}
            value={currentCoupon.title}
            onChange={e =>
              setCurrentCoupon({ ...currentCoupon, title: e.target.value })
            }
            sx={{ mb: 2, mt: 2 }}
          />
          <TextField
            id="code"
            fullWidth
            label={t('ADMIN.COUPONS.CODE')}
            value={currentCoupon.code}
            onChange={e =>
              setCurrentCoupon({ ...currentCoupon, code: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            id="percent"
            fullWidth
            label={t('ADMIN.COUPONS.DISCOUNT_PERCENT')}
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
            id="due_date"
            fullWidth
            label={t('ADMIN.COUPONS.DUE_DATE')}
            type="datetime-local"
            value={
              currentCoupon.due_date
                ? dayjs(currentCoupon.due_date).format('YYYY-MM-DDTHH:mm')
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
            slotProps={{
              inputLabel: { shrink: true },
            }}
            sx={{ mb: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>{t('COMMON.CANCEL')}</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {isEdit ? t('ADMIN.COUPONS.UPDATE') : t('ADMIN.COUPONS.CREATE')}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default AdminCoupons
