'use client'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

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
import { Autoplay, Navigation } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'

import { useGlobal } from '@/contexts/GlobalContext'
import { useProducts } from '@/contexts/ProductsContext'
import { formatCurrency } from '@/utils/currency'

const jobImages = [
  '/images/Job/beginner.jpg',
  '/images/Job/sword.png',
  '/images/Job/warrior.jpg',
  '/images/Job/knight.png',
  '/images/Job/thief-male.jpg',
  '/images/Job/thief.jpg',
  '/images/Job/thief2.png',
  '/images/Job/magician.jpg',
  '/images/Job/wizard.png',
  '/images/Job/archer-male.jpg',
  '/images/Job/archer.jpg',
]

interface PostMeta {
  slug: string
  title: string
  date: string
  description: string
}

const HomeContent = () => {
  const { t } = useTranslation()
  const { state: productsState, getProducts } = useProducts()
  const { buyNow } = useGlobal()
  const [posts, setPosts] = useState<PostMeta[]>([])

  useEffect(() => {
    getProducts()
    fetch('/api/posts')
      .then(res => res.json())
      .then(data => setPosts(data))
  }, [getProducts])

  const hotProducts = (productsState.products || []).filter(
    item => item.category === '熱銷商品'
  )

  const testimonials = [
    {
      image: '/images/npc1.png',
      name: t('HOME.TESTIMONIALS.PERSON1.NAME'),
      comment: t('HOME.TESTIMONIALS.PERSON1.COMMENT'),
    },
    {
      image: '/images/npc2.png',
      name: t('HOME.TESTIMONIALS.PERSON2.NAME'),
      comment: t('HOME.TESTIMONIALS.PERSON2.COMMENT'),
    },
    {
      image: '/images/npc3.png',
      name: t('HOME.TESTIMONIALS.PERSON3.NAME'),
      comment: t('HOME.TESTIMONIALS.PERSON3.COMMENT'),
    },
  ]

  return (
    <>
      {/* Banner */}
      <Box
        sx={{
          backgroundImage: 'url(/images/Banner/pocket.png)',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center bottom',
          height: { xs: '30vh', md: '50vh' },
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Box
          sx={{
            color: '#fff',
            backgroundColor: 'rgba(0, 0, 0, 0.55)',
            padding: '10px',
            borderRadius: '10px',
            width: '300px',
            minHeight: '90px',
            textAlign: 'center',
          }}
        >
          <Typography variant="h5" sx={{ lineHeight: 1.4 }}>
            {t('HOME.BANNER.TITLE')}
          </Typography>
          <Typography
            variant="h5"
            sx={{
              width: '10em',
              whiteSpace: 'nowrap',
              borderRight: '2px solid transparent',
              animation:
                'typing 3.5s steps(10, end), blink-caret 0.75s step-end infinite',
              overflow: 'hidden',
              letterSpacing: 0,
              '@keyframes typing': {
                from: { width: 0 },
                to: { width: '10em' },
              },
              '@keyframes blink-caret': {
                'from, to': { boxShadow: '2px 0 0 0 transparent' },
                '50%': { boxShadow: '2px 0 0 0' },
              },
            }}
          >
            {t('HOME.BANNER.SUBTITLE')}
          </Typography>
        </Box>
      </Box>

      {/* About Us */}
      <Container sx={{ py: 5, textAlign: 'center' }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 600,
            mb: 3,
            pb: 2,
            display: 'inline-block',
            borderBottom: '3px solid #c1170c',
          }}
        >
          {t('HOME.ABOUT.TITLE')}
        </Typography>
        <Typography variant="h4" sx={{ pb: 2 }}>
          {t('HOME.ABOUT.SHOP_NAME')}
        </Typography>
        <Box sx={{ maxWidth: '600px', mx: 'auto', mb: 3 }}>
          <Typography>{t('HOME.ABOUT.DESCRIPTION')}</Typography>
        </Box>
        <Link
          href="/category"
          style={{ color: '#c1170c', textDecoration: 'none' }}
        >
          {t('HOME.ABOUT.ENTER_SHOP')}
        </Link>
      </Container>

      {/* Latest Posts */}
      <Box sx={{ backgroundColor: '#ededed', py: 5 }}>
        <Container sx={{ textAlign: 'center' }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 600,
              mb: 4,
              pb: 2,
              display: 'inline-block',
              borderBottom: '3px solid #c1170c',
            }}
          >
            最新文章
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              gap: 3,
              textAlign: 'left',
            }}
          >
            {posts.map(post => (
              <Card
                key={post.slug}
                component={Link}
                href={`/blog/${post.slug}`}
                sx={{
                  p: 2,
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.15)',
                  },
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mb: 1, display: 'block' }}
                >
                  {post.date}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  {post.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {post.description}
                </Typography>
              </Card>
            ))}
          </Box>
          <Button
            component={Link}
            href="/blog"
            variant="text"
            color="primary"
            sx={{ mt: 3 }}
          >
            查看所有文章 →
          </Button>
        </Container>
      </Box>

      {/* Best Seller */}
      <Box sx={{ backgroundColor: '#ededed', py: 5 }}>
        <Container sx={{ pb: 5, textAlign: 'center' }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 600,
              mb: 4,
              pb: 2,
              display: 'inline-block',
              borderBottom: '3px solid #c1170c',
            }}
          >
            {t('HOME.BEST_SELLER.TITLE')}
          </Typography>
          {hotProducts.length > 0 && (
            <Swiper
              modules={[Navigation, Autoplay]}
              spaceBetween={30}
              slidesPerView={4}
              autoplay={{ delay: 3000, disableOnInteraction: false }}
              loop
              navigation
              breakpoints={{
                320: { slidesPerView: 1 },
                768: { slidesPerView: 2 },
                992: { slidesPerView: 3 },
              }}
            >
              {hotProducts.length > 0 &&
                hotProducts.map(item => (
                  <SwiperSlide key={item.id}>
                    <Card
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.16)',
                      }}
                    >
                      <Box
                        sx={{
                          position: 'relative',
                          borderBottom: '1px solid #dee2e6',
                        }}
                      >
                        <Chip
                          label={t('CATEGORY.HOT')}
                          color="error"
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
                          onClick={() => buyNow(item.id, 1)}
                        >
                          {t('PRODUCT.BUY_NOW')}
                        </Button>
                      </CardActions>
                    </Card>
                  </SwiperSlide>
                ))}
            </Swiper>
          )}
        </Container>
      </Box>

      {/* Comment */}
      <Box sx={{ backgroundColor: '#ededed', py: 5 }}>
        <Container sx={{ textAlign: 'center' }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 600,
              mb: 4,
              pb: 2,
              display: 'inline-block',
              borderBottom: '3px solid #c1170c',
            }}
          >
            {t('HOME.TESTIMONIALS.TITLE')}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              gap: 3,
              mb: 4,
            }}
          >
            {testimonials.map((person, index) => (
              <Box key={index} sx={{ flex: 1 }}>
                <Box
                  sx={{
                    width: 200,
                    height: 200,
                    borderRadius: '50%',
                    backgroundImage: `url(${person.image})`,
                    backgroundSize: 'contain',
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'center',
                    mx: 'auto',
                    mb: 3,
                    backgroundColor: '#f8f9fa',
                  }}
                />
                <Typography variant="h5" sx={{ mb: 3 }}>
                  {person.name}
                </Typography>
                <Typography>{person.comment}</Typography>
              </Box>
            ))}
          </Box>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Button
              component={Link}
              href="/category"
              variant="contained"
              color="primary"
              size="large"
              sx={{ fontWeight: 'bold', fontSize: { xs: 20, md: 24 } }}
            >
              {t('HOME.TESTIMONIALS.VIEW_ALL_PRODUCTS')}
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Job Swiper */}
      <Container sx={{ py: 5, textAlign: 'center' }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 600,
            mb: 3,
            pb: 2,
            display: 'inline-block',
            borderBottom: '3px solid #c1170c',
          }}
        >
          {t('HOME.JOBS.TITLE')}
        </Typography>
        <Typography variant="h4" sx={{ mb: 4 }}>
          {t('HOME.JOBS.DESCRIPTION')}
        </Typography>
        <Swiper
          modules={[Navigation, Autoplay]}
          spaceBetween={30}
          slidesPerView={4}
          centeredSlides
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          loop
          navigation
          breakpoints={{
            320: { slidesPerView: 1, spaceBetween: 10 },
            768: { slidesPerView: 2, centeredSlides: true },
            992: { slidesPerView: 3, centeredSlides: true },
            1024: { slidesPerView: 4, centeredSlides: false },
          }}
        >
          {jobImages.map((image, index) => (
            <SwiperSlide key={index}>
              <Box
                sx={{
                  position: 'relative',
                  height: 250,
                }}
              >
                <Image
                  src={image}
                  alt={`Job ${index + 1}`}
                  fill
                  style={{ objectFit: 'contain' }}
                  unoptimized
                />
              </Box>
            </SwiperSlide>
          ))}
        </Swiper>
      </Container>
    </>
  )
}

export default HomeContent
