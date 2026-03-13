'use client'

import Image from 'next/image'

import { useGlobal } from '@/contexts/GlobalContext'

const LoadingOverlay = () => {
  const { state } = useGlobal()

  if (!state.isLoading) return null

  return (
    <div className="fixed inset-0 z-[1301] flex items-center justify-center bg-black/50">
      <Image
        src="/images/GIFs/KingSlime.gif"
        alt="Loading"
        width={200}
        height={200}
        style={{ objectFit: 'contain' }}
        unoptimized
        loading="eager"
      />
    </div>
  )
}

export default LoadingOverlay
