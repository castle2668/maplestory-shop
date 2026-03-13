'use client'

import { X } from 'lucide-react'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { useGlobal } from '@/contexts/GlobalContext'

const severityVariant = (status: string) => {
  if (status === 'danger') return 'destructive'
  return 'default'
}

const AlertMessage = () => {
  const { state, removeMessage } = useGlobal()

  return (
    <div className="fixed top-[69px] left-1/2 -translate-x-1/2 z-[1100] w-[250px]">
      {state.messages.map(item => (
        <Alert
          key={item.timestamp}
          variant={severityVariant(item.status)}
          className="mb-2"
        >
          <AlertDescription className="flex items-center justify-between gap-2">
            <span>{item.message}</span>
            <button
              aria-label="close"
              onClick={() => removeMessage(item.timestamp)}
              className="shrink-0 opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </AlertDescription>
        </Alert>
      ))}
    </div>
  )
}

export default AlertMessage
