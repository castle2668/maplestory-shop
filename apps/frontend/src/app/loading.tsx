import Image from 'next/image'

const Loading = () => {
  return (
    <div className="flex justify-center items-center min-h-screen">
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

export default Loading
