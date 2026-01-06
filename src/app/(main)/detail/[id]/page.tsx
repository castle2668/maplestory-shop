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
import { useTranslation } from 'react-i18next'

import { useGlobal } from '@/contexts/GlobalContext'
import { apiGetProductDetail } from '@/lib/api'
import { formatCurrency } from '@/utils/currency'

const Detail = () => {
  const { t } = useTranslation()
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
    <Container sx={{ py: 5, mb: 4 }}>
      <Breadcrumbs sx={{ mb: 3 }}>
        <Button component={Link} href="/" color="primary">
          {t('NAV.HOME')}
        </Button>
        <Button component={Link} href="/category" color="primary">
          {t('NAV.PRODUCTS')}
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
              {t('PRODUCT.PRODUCT_DESCRIPTION')}
            </Typography>
            <Typography sx={{ mb: 4 }}>{product.content}</Typography>
            <Typography
              variant="h6"
              color="primary"
              sx={{ pt: 4, borderTop: '1px solid #dee2e6' }}
            >
              {t('PRODUCT.PRODUCT_SPECS')}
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
                  {t('PRODUCT.ORIGINAL_PRICE')} NT
                  {formatCurrency(product.origin_price)}
                </Typography>
                <Typography
                  variant="h5"
                  color="primary"
                  fontWeight={600}
                  sx={{ mb: 3, fontSize: 22 }}
                >
                  {t('PRODUCT.SPECIAL_PRICE')} NT{formatCurrency(product.price)}
                </Typography>
              </>
            )}

            <FormControl fullWidth sx={{ my: 3 }}>
              <InputLabel>{t('PRODUCT.SELECT_QUANTITY')}</InputLabel>
              <Select
                value={selectedQty}
                onChange={e => {
                  setSelectedQty(Number(e.target.value))
                }}
                label={t('PRODUCT.SELECT_QUANTITY')}
              >
                <MenuItem value={0} disabled>
                  {t('PRODUCT.SELECT_QUANTITY')}
                </MenuItem>
                {Array.from({ length: 10 }, (_, i) => i + 1).map(num => (
                  <MenuItem key={num} value={num}>
                    {t('PRODUCT.SELECT_QTY_OPTION', {
                      num,
                      unit: product.unit,
                    })}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Typography sx={{ mb: 3 }}>
              {t('PRODUCT.SUBTOTAL')}{' '}
              <strong>{formatCurrency(product.price * selectedQty)}</strong>{' '}
              {t('PRODUCT.CURRENCY_UNIT')}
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
              {t('PRODUCT.ADD_TO_CART')}
            </Button>

            <Typography
              variant="h6"
              color="primary"
              sx={{ pt: 4, borderTop: '1px solid #dee2e6' }}
            >
              {t('PRODUCT.SHIPPING_INFO')}
            </Typography>
            <Typography sx={{ mb: 3 }}>
              {t('PRODUCT.SHIPPING_NOTICE')}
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
                      {t('PRODUCT.DELIVERY_TIME')}
                    </TableCell>
                    <TableCell>
                      <Typography color="error">
                        {t('PRODUCT.DELIVERY_TIME_HIGHLIGHT')}
                      </Typography>
                      {t('PRODUCT.DELIVERY_TIME_DESC')}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>
                      {t('PRODUCT.DELIVERY_METHOD')}
                    </TableCell>
                    <TableCell>{t('PRODUCT.DELIVERY_METHOD_DESC')}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>
                      {t('PRODUCT.DELIVERY_RANGE')}
                    </TableCell>
                    <TableCell>{t('PRODUCT.DELIVERY_RANGE_DESC')}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>
                      {t('PRODUCT.AFTER_SALES')}
                    </TableCell>
                    <TableCell>{t('PRODUCT.AFTER_SALES_DESC')}</TableCell>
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
