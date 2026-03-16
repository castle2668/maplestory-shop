'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'

const NotFound = () => {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center gap-6 px-4">
      <h1 className="text-[8rem] sm:text-[10rem] font-bold text-primary leading-none">
        404
      </h1>
      <h2 className="text-xl text-muted-foreground">
        {t('ERROR.PAGE_NOT_FOUND')}
      </h2>
      <p className="text-muted-foreground mb-2">
        {t('ERROR.PAGE_NOT_FOUND_DESC')}
      </p>
      <Button asChild size="lg" className="px-8">
        <Link href="/">{t('NAV.HOME')}</Link>
      </Button>
    </div>
  )
}

export default NotFound
