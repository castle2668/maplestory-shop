'use client'

const Tiles = () => {
  return (
    <div
      className="h-[148px] bg-repeat-x z-[9] flex justify-center items-center"
      style={{ backgroundImage: 'url(/images/OmegaSector-thick.png)' }}
    >
      <p
        className="text-sm text-white font-bold italic text-center rounded-sm px-1 py-0.5 opacity-90"
        style={{
          background: '#332200',
          textShadow: '0px -1px 0px rgba(0, 0, 0, 0.6)',
          boxShadow: '0px 1px 0px rgba(255, 255, 255, 0.15)',
          border: '1px solid #221111',
          width: '60%',
        }}
      >
        Copyright © 2020-2025{' '}
        <a
          href="https://github.com/castle2668"
          target="_blank"
          rel="noopener noreferrer"
          className="text-white underline hover:text-yellow-300 transition-colors"
        >
          Sean Huang
        </a>
        .
        <br />
        All images and other contents related to MapleStory are the property of
        Nexon.
      </p>
    </div>
  )
}

export default Tiles
