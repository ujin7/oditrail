import RankingList from './RankingList'

export default function CandidateSpotSection({ ranking, onSelect, onBack }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-700">후보 목록 ({ranking.length}개)</h2>
        <button onClick={onBack} className="text-sm text-gray-400">
          추천으로
        </button>
      </div>
      <RankingList spots={ranking} onSelect={onSelect} />
    </div>
  )
}
