'use client'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Autoplay, Navigation } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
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

const HomeContent = () => {
  const { t } = useTranslation()
  const { state: productsState, getProducts } = useProducts()
  const { buyNow } = useGlobal()

  useEffect(() => {
    void getProducts()
  }, [getProducts])

  const hotProducts = (productsState.products || []).filter(
    item => item.category === '熱銷商品',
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
      <style>{`
        @keyframes typing {
          from { width: 0 }
          to { width: 10em }
        }
        @keyframes blink-caret {
          from, to { box-shadow: 2px 0 0 0 transparent }
          50% { box-shadow: 2px 0 0 0 }
        }
      `}</style>

      {/* Banner */}
      <div
        className="flex h-[30vh] items-center justify-center md:h-[50vh]"
        style={{
          backgroundImage: 'url(/images/Banner/pocket.png)',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center bottom',
        }}
      >
        <div className="min-h-[90px] w-[300px] rounded-[10px] bg-black/55 p-[10px] text-center text-white">
          <h5 className="text-xl leading-[1.4]">{t('HOME.BANNER.TITLE')}</h5>
          <h5
            className="overflow-hidden whitespace-nowrap text-xl"
            style={{
              width: '10em',
              borderRight: '2px solid transparent',
              letterSpacing: 0,
              animation:
                'typing 3.5s steps(10, end), blink-caret 0.75s step-end infinite',
            }}
          >
            {t('HOME.BANNER.SUBTITLE')}
          </h5>
        </div>
      </div>

      {/* About Us */}
      <div className="container mx-auto px-4 py-10 text-center">
        <h3 className="mb-6 inline-block border-b-[3px] border-primary pb-2 text-3xl md:text-4xl font-semibold">
          {t('HOME.ABOUT.TITLE')}
        </h3>
        <h4 className="pb-2 text-xl md:text-3xl">
          {t('HOME.ABOUT.SHOP_NAME')}
        </h4>
        <div className="mx-auto mb-6 max-w-[600px]">
          <p>{t('HOME.ABOUT.DESCRIPTION')}</p>
        </div>
        <Link href="/category" className="text-primary no-underline">
          {t('HOME.ABOUT.ENTER_SHOP')}
        </Link>
      </div>

      {/* Best Seller */}
      <div className="bg-[#ededed] py-10">
        <div className="container mx-auto px-4 text-center">
          <h3 className="mb-8 inline-block border-b-[3px] border-primary pb-2 text-3xl md:text-4xl font-semibold">
            {t('HOME.BEST_SELLER.TITLE')}
          </h3>
          {hotProducts.length > 0 && (
            <div className="overflow-x-clip pb-4">
              <Swiper
                modules={[Navigation, Autoplay]}
                spaceBetween={30}
                slidesPerView={4}
                autoplay={{ delay: 3000, disableOnInteraction: false }}
                loop
                navigation
                style={{ overflow: 'visible' }}
                breakpoints={{
                  320: { slidesPerView: 1 },
                  768: { slidesPerView: 2 },
                  992: { slidesPerView: 3 },
                }}
              >
                {hotProducts.map(item => (
                  <SwiperSlide key={item.id}>
                    <Card className="flex h-full flex-col shadow-lg">
                      <div className="relative border-b border-[#dee2e6]">
                        <Badge
                          variant="destructive"
                          className="absolute right-2 top-2 z-10"
                        >
                          {t('CATEGORY.HOT')}
                        </Badge>
                        <div
                          className="my-8 h-[100px] sm:h-[120px]"
                          style={{
                            backgroundImage: `url(${item.imageUrl})`,
                            backgroundSize: 'contain',
                            backgroundRepeat: 'no-repeat',
                            backgroundPosition: 'center',
                          }}
                        />
                      </div>
                      <CardContent className="flex-1">
                        <p className="text-center text-base font-bold">
                          {item.title}
                        </p>
                        <p className="overflow-hidden text-ellipsis whitespace-nowrap text-center text-sm text-muted-foreground">
                          {item.content}
                        </p>
                        <div className="mt-4 flex items-end justify-center">
                          {item.price ? (
                            <>
                              <del className="pr-2 text-xl text-muted-foreground">
                                {formatCurrency(item.originPrice)}
                              </del>
                              <span className="text-2xl font-bold text-primary">
                                {formatCurrency(item.price)}
                              </span>
                            </>
                          ) : (
                            <span className="text-2xl">
                              {formatCurrency(item.originPrice)}
                            </span>
                          )}
                        </div>
                      </CardContent>
                      <CardFooter className="flex-col gap-2">
                        <Button asChild variant="outline" className="w-full">
                          <Link href={`/detail/${item.id}`}>
                            {t('PRODUCT.VIEW_MORE')}
                          </Link>
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => buyNow(item.id, 1)}
                        >
                          {t('PRODUCT.BUY_NOW')}
                        </Button>
                      </CardFooter>
                    </Card>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          )}
        </div>
      </div>

      {/* Comment */}
      <div className="bg-[#ededed] py-10">
        <div className="container mx-auto px-4 text-center">
          <h3 className="mb-8 inline-block border-b-[3px] border-primary pb-2 text-3xl md:text-4xl font-semibold">
            {t('HOME.TESTIMONIALS.TITLE')}
          </h3>
          <div className="mb-8 flex flex-col gap-6 md:flex-row">
            {testimonials.map(person => (
              <div key={person.name} className="flex-1">
                <div
                  className="mx-auto mb-6 h-[200px] w-[200px] rounded-full bg-[#f8f9fa]"
                  style={{
                    backgroundImage: `url(${person.image})`,
                    backgroundSize: 'contain',
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'center',
                  }}
                />
                <h5 className="mb-6 text-2xl">{person.name}</h5>
                <p>{person.comment}</p>
              </div>
            ))}
          </div>
          <div className="mb-8 text-center">
            <Button asChild size="lg" className="text-xl font-bold md:text-2xl">
              <Link href="/category">
                {t('HOME.TESTIMONIALS.VIEW_ALL_PRODUCTS')}
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Job Swiper */}
      <div className="container mx-auto px-4 py-10 text-center">
        <h3 className="mb-6 inline-block border-b-[3px] border-primary pb-2 text-3xl md:text-4xl font-semibold">
          {t('HOME.JOBS.TITLE')}
        </h3>
        <h4 className="mb-8 text-xl md:text-3xl">
          {t('HOME.JOBS.DESCRIPTION')}
        </h4>
        <div className="relative px-8 md:px-12">
          <Swiper
            modules={[Navigation, Autoplay]}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            loop
            navigation
            breakpoints={{
              0: { slidesPerView: 1.5, spaceBetween: 16, centeredSlides: true },
              480: {
                slidesPerView: 2.5,
                spaceBetween: 20,
                centeredSlides: true,
              },
              768: {
                slidesPerView: 3,
                spaceBetween: 24,
                centeredSlides: false,
              },
              1024: {
                slidesPerView: 4,
                spaceBetween: 28,
                centeredSlides: false,
              },
              1280: {
                slidesPerView: 5,
                spaceBetween: 30,
                centeredSlides: false,
              },
            }}
          >
            {jobImages.map((image, index) => (
              <SwiperSlide key={image}>
                <div className="relative h-[250px]">
                  <Image
                    src={image}
                    alt={`Job ${index + 1}`}
                    fill
                    style={{ objectFit: 'contain' }}
                    unoptimized
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </>
  )
}

export default HomeContent
