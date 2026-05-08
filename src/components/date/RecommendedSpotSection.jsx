import RankingList from './RankingList'
import RecommendedSpotCard from './RecommendedSpotCard'

export default function RecommendedSpotSection({
  selectedDate,
  recommended,
  ranking,
  onConfirm,
  onRandom,
  onShowList,
}) {
  if (!recommended) return null

  return (
    <>
      <RecommendedSpotCard
        selectedDate={selectedDate}
        spot={recommended}
        onConfirm={onConfirm}
        onRandom={onRandom}
        onShowList={onShowList}
      />

      <h3 className="text-sm font-semibold text-gray-500 mb-3">오디오 중심 관광지 TOP 10</h3>
      <RankingList spots={ranking.slice(0, 10)} onSelect={onConfirm} readonly />
    </>
  )
}
