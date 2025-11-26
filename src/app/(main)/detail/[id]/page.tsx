'use client'

import Box from '@mui/material/Box'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Select from '@mui/material/Select'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import { useGlobal } from '@/contexts/GlobalContext'
import { apiGetProductDetail } from '@/lib/api'
import { formatCurrency } from '@/utils/currency'

const Detail = () => {
  const params = useParams()
  const { addToCart, updateLoading } = useGlobal()
  const [product, setProduct] = useState<any>({ num: 0 })
  const [selectedQty, setSelectedQty] = useState<number>(0)

  useEffect(() => {
    const id = params?.id as string
    if (!id) return

    const fetchProduct = async () => {
      try {
        updateLoading(true)
        const response = await apiGetProductDetail(id)
        setProduct({ ...response.data.product, num: 0 })
      } catch (error) {
        console.error('Failed to fetch product:', error)
      } finally {
        updateLoading(false)
      }
    }
    fetchProduct()
  }, [params?.id, updateLoading])

  const handleAddToCart = () => {
    if (selectedQty > 0) {
      addToCart(product.id, selectedQty)
    }
  }

  const getBadgeColor = (category: string) => {
    if (category === '熱銷商品') return 'error'
    if (category === '最新商品') return 'warning'
    if (category === '楓葉武器' || category === '楓葉防具') return 'primary'
    if (category === '不速之客') return 'default'
    return 'default'
  }

  return (
    <Container sx={{ py: 3 }}>
      <Breadcrumbs sx={{ mb: 3 }}>
        <Button component={Link} href="/" color="primary">
          首頁
        </Button>
        <Button component={Link} href="/category" color="primary">
          所有商品
        </Button>
        <Typography color="text.primary">{product.title}</Typography>
      </Breadcrumbs>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 3,
        }}
      >
        {/* Left Column - Product Image and Description */}
        <Box sx={{ flex: 1 }}>
          <Box
            sx={{
              border: '4px double #939699',
              borderRadius: '10px',
              p: { xs: 3, sm: 4 },
            }}
          >
            <Box
              sx={{
                height: { xs: 120, sm: 220 },
                backgroundImage: `url(${product.imageUrl})`,
                backgroundSize: 'contain',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
                mb: 4,
              }}
            />
            <Typography
              variant="h6"
              color="primary"
              sx={{ pt: 4, borderTop: '1px solid #dee2e6' }}
            >
              【商品敘述】
            </Typography>
            <Typography sx={{ mb: 4 }}>{product.content}</Typography>
            <Typography
              variant="h6"
              color="primary"
              sx={{ pt: 4, borderTop: '1px solid #dee2e6' }}
            >
              【商品規格】
            </Typography>
            <Typography>{product.description}</Typography>
          </Box>
        </Box>

        {/* Right Column - Product Info */}
        <Box sx={{ flex: 1 }}>
          <Box
            sx={{
              border: '4px double #939699',
              borderRadius: '10px',
              p: { xs: 3, sm: 4 },
            }}
          >
            <Chip
              label={product.category}
              color={getBadgeColor(product.category)}
              sx={{
                float: 'right',
                mb: 2,
              }}
            />
            <Typography
              variant="h4"
              sx={{
                fontWeight: 600,
                letterSpacing: 3,
                position: 'relative',
                pb: 4,
                borderBottom: '1px solid #dee2e6',
                mb: 4,
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: '3px',
                  left: 0,
                  right: 0,
                  height: '2px',
                  background: '#adb5bd',
                },
              }}
            >
              {product.title}
            </Typography>

            {!product.price ? (
              <Typography variant="h5" sx={{ mt: 4, mb: 3 }}>
                NT{formatCurrency(product.origin_price)}
              </Typography>
            ) : (
              <>
                <Typography variant="h6" color="text.secondary" sx={{ mt: 4 }}>
                  原價 NT{formatCurrency(product.origin_price)}
                </Typography>
                <Typography
                  variant="h5"
                  color="primary"
                  fontWeight={600}
                  sx={{ mb: 3, fontSize: 22 }}
                >
                  特價 NT{formatCurrency(product.price)}
                </Typography>
              </>
            )}

            <FormControl fullWidth sx={{ my: 3 }}>
              <InputLabel>請選擇數量</InputLabel>
              <Select
                value={selectedQty}
                onChange={e => {
                  setSelectedQty(Number(e.target.value))
                }}
                label="請選擇數量"
              >
                <MenuItem value={0} disabled>
                  請選擇數量
                </MenuItem>
                {Array.from({ length: 10 }, (_, i) => i + 1).map(num => (
                  <MenuItem key={num} value={num}>
                    選購 {num} {product.unit}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Typography sx={{ mb: 3 }}>
              小計{' '}
              <strong>{formatCurrency(product.price * selectedQty)}</strong> 元
            </Typography>

            <Button
              variant="contained"
              color="primary"
              fullWidth
              size="large"
              disabled={selectedQty === 0}
              onClick={handleAddToCart}
              sx={{ mb: 4 }}
            >
              加到購物車
            </Button>

            <Typography
              variant="h6"
              color="primary"
              sx={{ pt: 4, borderTop: '1px solid #dee2e6' }}
            >
              【配送及其他說明】
            </Typography>
            <Typography sx={{ mb: 3 }}>
              為保障會員個資安全，您所訂購的商品之出貨標籤上，我們將會遮蔽部份姓名，如造成您的收貨困擾，請見諒。
            </Typography>

            <TableContainer
              component={Paper}
              sx={{
                border: '3px solid #ccc',
                borderRadius: '10px',
              }}
            >
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold', width: '96px' }}>
                      寄送時間：
                    </TableCell>
                    <TableCell>
                      <Typography color="error">
                        弓箭手村6h到貨（試營運）
                      </Typography>
                      全島24h到貨，遲到提供100元現金積點。全年無休，週末假日照常出貨。
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>
                      送貨方式：
                    </TableCell>
                    <TableCell>
                      透過篤伊宅配公司送達。
                      <br />
                      消費者訂購之商品若經配送兩次無法送達，再經本公司以電話與Email均無法聯繫逾三天者，本公司將取消該筆訂單，並且全額退款。
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>
                      送貨範圍：
                    </TableCell>
                    <TableCell>
                      限維多利亞島與離島地區，部分離島地區（包括鯨魚號、黃金海灘、台灣…等）貨件，將送至到岸船公司碼頭，需請收貨人自行至碼頭取貨。注意！收件地址請勿為郵政信箱。
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>
                      售後服務：
                    </TableCell>
                    <TableCell>新品瑕疵</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Box>
      </Box>
    </Container>
  )
}

export default Detail
