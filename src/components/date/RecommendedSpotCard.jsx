import { formatCongestionRate, getCongestionColor, getCongestionLabel } from '../../utils/congestion'

export default function RecommendedSpotCard({ selectedDate, spot, onConfirm, onRandom, onShowList }) {
  if (!spot) return null

  return (
    <div>
      <h2 className="mb-3 text-sm font-black text-[#075f5b]">
        {selectedDate} 추천 중심 관광지
      </h2>

      <div className={`ot-panel mb-4 p-5 ${getCongestionColor(spot.cnctrRate)}`}>
        <p className="mb-1 text-xs font-black">오디오 해설 중심 관광지</p>
        <p className="mb-1 text-2xl font-black">{spot.tAtsNm}</p>
        <p className="mb-1 text-sm font-bold">{spot.regionName}</p>
        <p className="text-sm font-semibold">
          혼잡도 {formatCongestionRate(spot.cnctrRate)} · {getCongestionLabel(spot.cnctrRate)}
        </p>
      </div>

      <div className="flex flex-col gap-3 mb-5">
        <button
          onClick={() => onConfirm(spot)}
          className="ot-btn ot-btn-primary h-16 w-full px-4 py-4"
        >
          이 추천으로 코스 생성
        </button>
        <button
          onClick={onRandom}
          className="ot-btn ot-btn-ghost w-full border border-[#F4E8D9] bg-white py-4"
        >
          다른 추천 보기
        </button>
        <button
          onClick={onShowList}
          className="ot-btn ot-btn-secondary w-full py-4"
        >
          후보 직접 보기
        </button>
      </div>
    </div>
  )
}
