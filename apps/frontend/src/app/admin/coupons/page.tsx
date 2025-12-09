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

import Pagination from '@/components/shared/Pagination'
import { useGlobal } from '@/contexts/GlobalContext'
import {
  apiAdminAddCoupon,
  apiAdminDeleteCoupon,
  apiAdminGetCoupon,
  apiAdminUpdateCoupon,
} from '@/lib/api'

const AdminCoupons = () => {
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
    } catch (error: any) {
      // 從後端錯誤回應中提取具體的錯誤訊息
      const errorMessage =
        error?.response?.data?.message || error?.message || '取得優惠券列表失敗'
      updateMessage(errorMessage, 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const handleOpen = (edit: boolean, coupon?: any) => {
    setIsEdit(edit)
    if (edit && coupon) {
      // 編輯模式：轉換日期格式
      setCurrentCoupon({
        ...coupon,
        // 如果 due_date 存在且有效，轉換為 ISO 字串
        due_date: coupon.due_date
          ? dayjs(coupon.due_date).isValid()
            ? dayjs(coupon.due_date).toISOString()
            : null
          : null,
      })
    } else {
      // 新建模式：初始化空值
      setCurrentCoupon({
        title: '',
        code: '',
        percent: 0,
        due_date: null,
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

      // 驗證必填欄位
      if (!currentCoupon.title || !currentCoupon.code) {
        updateMessage('請填寫標題和優惠碼', 'danger')
        return
      }

      // 驗證折扣百分比
      if (!currentCoupon.percent || currentCoupon.percent <= 0) {
        updateMessage('折扣百分比必須大於 0', 'danger')
        return
      }

      // 準備提交的資料，過濾掉空值
      const submitData = {
        ...currentCoupon,
        // 如果 due_date 為 null 或空字串，則不包含此欄位
        ...(currentCoupon.due_date ? { due_date: currentCoupon.due_date } : {}),
      }

      if (isEdit) {
        await apiAdminUpdateCoupon(currentCoupon.id, { data: submitData })
        updateMessage('優惠券更新成功', 'success')
      } else {
        await apiAdminAddCoupon({ data: submitData })
        updateMessage('優惠券建立成功', 'success')
      }
      handleClose()
      getCoupons(pagination?.current_page || 1)
    } catch (error: any) {
      // 從後端錯誤回應中提取具體的錯誤訊息
      let errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        (isEdit ? '優惠券更新失敗' : '優惠券建立失敗')

      // 過濾掉技術性的資料庫錯誤訊息，轉換為使用者友善的訊息
      if (
        errorMessage.includes('invalid input syntax') ||
        errorMessage.includes('timestamp') ||
        errorMessage.includes('NaN')
      ) {
        errorMessage = '日期格式錯誤，請重新選擇日期'
      }

      updateMessage(errorMessage, 'danger')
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
    } catch (error: any) {
      // 從後端錯誤回應中提取具體的錯誤訊息
      const errorMessage =
        error?.response?.data?.message || error?.message || '優惠券刪除失敗'
      updateMessage(errorMessage, 'danger')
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
                  {coupon.due_date
                    ? dayjs(coupon.due_date).format('YYYY-MM-DD HH:mm:ss')
                    : '-'}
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
            id="title"
            fullWidth
            label="標題"
            value={currentCoupon.title}
            onChange={e =>
              setCurrentCoupon({ ...currentCoupon, title: e.target.value })
            }
            sx={{ mb: 2, mt: 2 }}
          />
          <TextField
            id="code"
            fullWidth
            label="優惠碼"
            value={currentCoupon.code}
            onChange={e =>
              setCurrentCoupon({ ...currentCoupon, code: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            id="percent"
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
            id="due_date"
            fullWidth
            label="到期日"
            type="datetime-local"
            value={
              currentCoupon.due_date
                ? dayjs(currentCoupon.due_date).isValid()
                  ? dayjs(currentCoupon.due_date).format('YYYY-MM-DDTHH:mm')
                  : ''
                : ''
            }
            onChange={e => {
              // datetime-local 輸入的是本地時間字串 (例如: "2024-12-31T23:59")
              if (!e.target.value) {
                // 如果清空日期，設為 null
                setCurrentCoupon({
                  ...currentCoupon,
                  due_date: null,
                })
                return
              }
              // 驗證日期是否有效
              const localDate = new Date(e.target.value)
              if (isNaN(localDate.getTime())) {
                // 無效日期，不更新
                return
              }
              // 轉換為 ISO 字串格式，後端會自動轉換為 Date
              setCurrentCoupon({
                ...currentCoupon,
                due_date: localDate.toISOString(),
              })
            }}
            slotProps={{
              inputLabel: { shrink: true },
            }}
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

export default AdminCoupons
