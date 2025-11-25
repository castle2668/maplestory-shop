import DetailPage from '@/views/Detail'

export default function Detail({ params }: { params: { id: string } }) {
  return <DetailPage productId={params.id} />
}
