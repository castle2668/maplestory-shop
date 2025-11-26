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
import { useEffect } from 'react'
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

const Home = () => {
  const { state: productsState, getProducts } = useProducts()
  const { buyNow } = useGlobal()

  useEffect(() => {
    getProducts()
  }, [getProducts])

  const hotProducts = (productsState.products || []).filter(
    item => item.category === '熱銷商品'
  )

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
            回到最初的感動…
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
            我在冒險的起點等你！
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
          ABOUT US
        </Typography>
        <Typography variant="h4" sx={{ pb: 2 }}>
          MapleStory Shop
        </Typography>
        <Box sx={{ maxWidth: '600px', mx: 'auto', mb: 3 }}>
          <Typography>
            在楓之谷世界中，打倒怪物後繼續前進是生存的唯一方式。 MapleStory Shop
            提供您冒險時所需要的裝備，有了這些裝備，在執行任務時不管是怪物還是
            BOSS 都能像切菜一樣輕鬆地打倒。
          </Typography>
        </Box>
        <Link
          href="/category"
          style={{ color: '#c1170c', textDecoration: 'none' }}
        >
          進入商城
        </Link>
      </Container>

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
            最受歡迎的商品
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
                          label="熱銷商品"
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
                          查看更多
                        </Button>
                        <Button
                          variant="outlined"
                          color="primary"
                          fullWidth
                          onClick={() => buyNow(item.id, 1)}
                        >
                          立即購買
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
            看看其他人怎麼說
          </Typography>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              gap: 3,
              mb: 4,
            }}
          >
            {[
              {
                image: '/images/npc1.png',
                name: '上班族阿凱',
                comment:
                  '在我還沒發現 MapleStory Shop 之前，我下班後還得自己花時間找資料。多虧了這裡有各式各樣的裝備與詳細的介紹，讓我省下許多時間並且購買到想要的裝備。',
              },
              {
                image: '/images/npc2.png',
                name: '大學生悠娜',
                comment:
                  '男友找我一起玩楓之谷，但是他平常都要上班，所以我總是一個人解任務。購買 MapleStory Shop 的裝備後，我練等的速度加快許多，不只提升我的遊戲體驗，也讓我找到一群好朋友交流哩。',
              },
              {
                image: '/images/npc3.png',
                name: '高中生奈蘿',
                comment:
                  '每天下課回到家的第一件事就是玩楓之谷，可是我每次都打不過任務裡的 BOSS。但是自從我買了 MapleStory Shop 推薦的裝備之後，打起怪來就像切菜一樣輕鬆了呢！',
              },
            ].map((person, index) => (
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
              查看所有商品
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
          各職業展示
        </Typography>
        <Typography variant="h4" sx={{ mb: 4 }}>
          我們為不同的職業提供裝備上的選擇。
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

export default Home
