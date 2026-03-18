'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'

export default function AdminError({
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
      <h2 className="mb-4 text-2xl font-bold text-destructive">Admin Error</h2>
      <p className="mb-2 max-w-lg text-muted-foreground">
        An error occurred in the admin panel. Please try again or contact
        support if the issue persists.
      </p>
      <p className="mb-2 max-w-lg font-mono text-sm text-destructive/80">
        {error.message}
      </p>
      {error.digest && (
        <p className="mb-6 font-mono text-xs text-muted-foreground">
          Digest: {error.digest}
        </p>
      )}
      <div className="flex gap-4">
        <button
          onClick={() => reset()}
          className="rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary/90"
        >
          Retry
        </button>
        <a
          href="/admin/products"
          className="rounded-lg border border-input px-6 py-3 font-semibold transition-colors hover:bg-accent"
        >
          Admin Home
        </a>
      </div>
    </div>
  )
}
