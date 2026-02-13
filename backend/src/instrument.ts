import 'dotenv/config'
import * as Sentry from '@sentry/nestjs'

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV || 'development',
  enabled: process.env.NODE_ENV === 'production',
  sendDefaultPii: true,
  tracesSampleRate: 0.1,
})
