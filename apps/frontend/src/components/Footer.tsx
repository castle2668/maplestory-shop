'use client'

import Image from 'next/image'

import Tiles from './Tiles'

const Footer = () => {
  return (
    <footer className="bg-white pt-60">
      <div className="max-w-7xl mx-auto px-4 pt-5 relative">
        {/* Desktop: people image */}
        <div className="absolute bottom-[-8px] right-0 hidden md:block">
          <Image
            src="/images/people.png"
            alt="people"
            width={600}
            height={130}
            style={{ objectFit: 'cover' }}
          />
        </div>
        {/* Mobile: mushroom gif */}
        <div className="absolute bottom-[-8px] right-0 block md:hidden">
          <Image
            src="/images/GIFs/mushroom.gif"
            alt="mushroom"
            width={70}
            height={70}
            style={{ objectFit: 'contain' }}
            unoptimized
          />
        </div>
        <div className="absolute bottom-[-8px] left-[150px] block md:hidden">
          <Image
            src="/images/GIFs/mushroom2.gif"
            alt="mushroom2"
            width={70}
            height={70}
            style={{ objectFit: 'contain' }}
            unoptimized
          />
        </div>
        <div className="absolute bottom-[-8px] left-[80px]">
          <Image
            src="/images/roger.png"
            alt="roger"
            width={70}
            height={70}
            style={{ objectFit: 'contain' }}
          />
        </div>
        <div className="absolute bottom-[-8px] left-0">
          <Image
            src="/images/mary.png"
            alt="mary"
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
