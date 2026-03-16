'use client'

import Image from 'next/image'

import Tiles from './Tiles'

const Footer = () => {
  return (
    <footer className="bg-white pt-24 md:pt-40">
      <div className="max-w-7xl mx-auto px-4 pt-5 relative pointer-events-none select-none">
        {/* Desktop: people image */}
        <div className="absolute bottom-0 right-0 hidden md:block">
          <Image
            src="/images/people.png"
            alt=""
            width={600}
            height={130}
            style={{ objectFit: 'cover' }}
          />
        </div>
        {/* Mobile: mushroom gif */}
        <div className="absolute bottom-0 right-0 block md:hidden">
          <Image
            src="/images/GIFs/mushroom.gif"
            alt=""
            width={70}
            height={70}
            style={{ objectFit: 'contain' }}
            unoptimized
          />
        </div>
        <div className="absolute bottom-0 left-[150px] block md:hidden">
          <Image
            src="/images/GIFs/mushroom2.gif"
            alt=""
            width={70}
            height={70}
            style={{ objectFit: 'contain' }}
            unoptimized
          />
        </div>
        <div className="absolute bottom-0 left-[80px]">
          <Image
            src="/images/roger.png"
            alt=""
            width={70}
            height={70}
            style={{ objectFit: 'contain' }}
          />
        </div>
        <div className="absolute bottom-0 left-0">
          <Image
            src="/images/mary.png"
            alt=""
            width={70}
            height={70}
            style={{ objectFit: 'contain' }}
          />
        </div>
      </div>
      <Tiles />
    </footer>
  )
}

export default Footer
