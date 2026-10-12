import RankingList from './RankingList'
import RecommendedSpotCard from './RecommendedSpotCard'

export default function RecommendedSpotSection({
  selectedDate,
  recommended,
  ranking,
  onConfirm,
  onPreview,
}) {
  if (!recommended) return null

  return (
    <>
      <RecommendedSpotCard
        selectedDate={selectedDate}
        spot={recommended}
        onConfirm={onConfirm}
      />

      <h3 className="mb-3 text-sm font-black text-[#075f5b]">이 날짜에 덜 붐비는 관광지 TOP 10</h3>
      <RankingList spots={ranking.slice(0, 10)} onPreview={onPreview} onSelect={onConfirm} />
    </>
  )
}
