'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'

export default function MainError({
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
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-6 text-6xl">&#x1F341;</div>
      <h2 className="mb-4 text-3xl font-bold text-primary">
        Oops! Something went wrong
      </h2>
      <p className="mb-8 max-w-md text-muted-foreground">
        An unexpected error occurred while loading this page. Please try again
        or return to the homepage.
      </p>
      {error.digest && (
        <p className="mb-4 font-mono text-xs text-muted-foreground">
          Error ID: {error.digest}
        </p>
      )}
      <div className="flex gap-4">
        <button
          onClick={() => reset()}
          className="rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary/90"
        >
          Try Again
        </button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/"
          className="rounded-lg border border-primary px-6 py-3 font-semibold text-primary transition-colors hover:bg-primary/10"
        >
          Back to Home
        </a>
      </div>
    </div>
  )
}
