'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: Readonly<{
  error: Error & { digest?: string }
  reset: () => void
}>) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="zh-TW">
      <body>
        <h2>發生錯誤</h2>
        <button onClick={() => reset()}>重試</button>
      </body>
    </html>
  )
}
