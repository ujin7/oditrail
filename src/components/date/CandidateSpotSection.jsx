import RankingList from './RankingList'

export default function CandidateSpotSection({ ranking, onPreview, onSelect, onBack }) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-black text-[#075f5b]">후보 목록 ({ranking.length}개)</h2>
        <button onClick={onBack} className="text-sm font-black text-[#8a817a]">
          추천으로
        </button>
      </div>
      <RankingList spots={ranking} onPreview={onPreview} onSelect={onSelect} />
    </div>
  )
}
