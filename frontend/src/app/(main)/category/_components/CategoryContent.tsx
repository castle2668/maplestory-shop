'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import Pagination from '@/components/shared/Pagination'
import { useGlobal } from '@/contexts/GlobalContext'
import { useProducts } from '@/contexts/ProductsContext'
import { formatCurrency } from '@/utils/currency'

const useCategories = () => {
  const { t } = useTranslation()
  return [
    { name: '', image: '/images/GIFs/pig.gif', label: t('CATEGORY.ALL') },
    {
      name: '熱銷商品',
      image: '/images/Korean Fan.png',
      label: t('CATEGORY.HOT'),
    },
    {
      name: '最新商品',
      image: '/images/Poison Mushroom.png',
      label: t('CATEGORY.NEW'),
    },
    {
      name: '楓葉武器',
      image: '/images/MapleScorpio.png',
      label: t('CATEGORY.MAPLE_WEAPON'),
    },
    {
      name: '楓葉防具',
      image: '/images/MapleShield.png',
      label: t('CATEGORY.MAPLE_ARMOR'),
    },
    {
      name: '不速之客',
      image: '/images/Last Unwelcome Guest Dagger (LUK).png',
      label: t('CATEGORY.UNWELCOME_GUEST'),
    },
  ]
}

const CategoryContent = () => {
  const { t } = useTranslation()
  const { state: productsState, getAllProducts, getProducts } = useProducts()
  const { addToCart } = useGlobal()
  const [tempCategory, setTempCategory] = useState('')
  const categories = useCategories()

  useEffect(() => {
    getAllProducts()
    getProducts()
  }, [getAllProducts, getProducts])

  const activeProducts =
    tempCategory === ''
      ? productsState.allProducts || []
      : (productsState.products || []).filter(
          item => item.category === tempCategory,
        )

  const getBadgeColor = (category: string) => {
    if (category === '熱銷商品') return 'error'
    if (category === '最新商品') return 'warning'
    if (category === '楓葉武器' || category === '楓葉防具') return 'primary'
    if (category === '不速之客') return 'default'
    return 'default'
  }

  return (
    <>
      <Box
        sx={{
          backgroundImage: 'url(/images/Banner/mobs.jpg)',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center top',
          height: { xs: '30vh', md: '50vh' },
        }}
      />
      <Container sx={{ py: 5 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', lg: 'row' },
            gap: 3,
          }}
        >
          {/* Category Sidebar */}
          <Box
            sx={{
              width: { xs: '100%', lg: '25%' },
              position: { lg: 'sticky' },
              top: { lg: '93px' },
              alignSelf: 'flex-start',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 2,
                justifyContent: { xs: 'space-between', lg: 'flex-start' },
              }}
            >
              {categories.map(cat => (
                <Button
                  key={cat.name}
                  variant={tempCategory === cat.name ? 'contained' : 'outlined'}
                  color={tempCategory === cat.name ? 'primary' : 'inherit'}
                  onClick={() => setTempCategory(cat.name)}
                  sx={{
                    borderRadius: '5px',
                    border: '0.5px solid #ccc',
                    transition: 'all 0.5s',
                    width: { xs: '100%', sm: '30%', lg: '100%' },
                    flexDirection: 'row',
                    justifyContent: 'flex-start',
                    '&:hover': {
                      border: '0.5px solid #c1170c',
                      boxShadow: '0 1px 5px #c1170c',
                    },
                    ...(tempCategory === cat.name && {
                      border: '0.5px solid #c1170c',
                      boxShadow: '0 2px 10px #c1170c',
                    }),
                  }}
                >
                  <Image
                    src={cat.image}
                    alt={cat.label}
                    width={50}
                    height={50}
                    style={{ objectFit: 'contain' }}
                  />
                  <Typography sx={{ ml: 2, fontWeight: 'bold' }}>
                    {cat.label}
                  </Typography>
                </Button>
              ))}
            </Box>
          </Box>

          {/* Products */}
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 600,
                mb: 3,
                pb: 2,
                display: 'inline-block',
                borderBottom: '3px solid #c1170c',
              }}
            >
              {categories.find(c => c.name === tempCategory)?.label ||
                t('CATEGORY.ALL')}
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                  lg: 'repeat(3, 1fr)',
                },
                gap: 3,
                mb: 4,
              }}
            >
              {activeProducts.map(item => (
                <Card
                  key={item.id}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.5s',
                    '&:hover': {
                      boxShadow: '0 1px 3px #000',
                    },
                  }}
                >
                  <Box
                    sx={{
                      position: 'relative',
                      borderBottom: '1px solid #dee2e6',
                    }}
                  >
                    <Chip
                      label={item.category}
                      color={getBadgeColor(item.category)}
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        zIndex: 1,
                      }}
                    />
                    <Box
                      sx={{
                        height: { xs: 100, sm: 120 },
                        backgroundImage: `url(${item.imageUrl})`,
                        backgroundSize: 'contain',
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'center',
                        mt: 4,
                        mb: 4,
                      }}
                    />
                  </Box>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography
                      variant="h6"
                      component="div"
                      textAlign="center"
                      fontWeight="bold"
                    >
                      {item.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      textAlign="center"
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.content}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'flex-end',
                        mt: 2,
                      }}
                    >
                      {!item.price ? (
                        <Typography variant="h5">
                          {formatCurrency(item.origin_price)}
                        </Typography>
                      ) : (
                        <>
                          <Typography
                            variant="h6"
                            component="del"
                            color="text.secondary"
                            sx={{ pr: 1 }}
                          >
                            {formatCurrency(item.origin_price)}
                          </Typography>
                          <Typography
                            variant="h5"
                            color="primary"
                            fontWeight="bold"
                          >
                            {formatCurrency(item.price)}
                          </Typography>
                        </>
                      )}
                    </Box>
                  </CardContent>
                  <CardActions
                    sx={{
                      flexDirection: { xs: 'column', xl: 'row' },
                      gap: 1,
                      p: 2,
                    }}
                  >
                    <Button
                      component={Link}
                      href={`/detail/${item.id}`}
                      variant="outlined"
                      color="secondary"
                      fullWidth
                    >
                      {t('PRODUCT.VIEW_MORE')}
                    </Button>
                    <Button
                      variant="outlined"
                      color="primary"
                      fullWidth
                      onClick={() => addToCart(item.id, 1)}
                    >
                      {t('PRODUCT.ADD_TO_CART')}
                    </Button>
                  </CardActions>
                </Card>
              ))}
            </Box>
            {tempCategory === '' && productsState.pagination && (
              <Pagination
                pagination={productsState.pagination}
                onChange={page => getAllProducts(page)}
              />
            )}
          </Box>
        </Box>
      </Container>
    </>
  )
}

export default CategoryContent
