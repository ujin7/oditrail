import { formatCongestionRate, getCongestionColor, getCongestionLabel } from '../../utils/congestion'

export default function RecommendedSpotCard({ selectedDate, spot, onConfirm, onRandom, onShowList }) {
  if (!spot) return null

  return (
    <div>
      <h2 className="text-sm font-semibold text-gray-500 mb-3">
        {selectedDate} 추천 중심 관광지
      </h2>

      <div className={`rounded-2xl p-5 mb-4 ${getCongestionColor(spot.cnctrRate)}`}>
        <p className="text-xs font-semibold mb-1">오디오 해설 중심 관광지</p>
        <p className="text-2xl font-bold mb-1">{spot.tAtsNm}</p>
        <p className="text-sm font-medium mb-1">{spot.regionName}</p>
        <p className="text-sm">
          혼잡도 {formatCongestionRate(spot.cnctrRate)} · {getCongestionLabel(spot.cnctrRate)}
        </p>
      </div>

      <div className="flex flex-col gap-3 mb-5">
        <button
          onClick={() => onConfirm(spot)}
          className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold"
        >
          이 추천으로 코스 생성
        </button>
        <button
          onClick={onRandom}
          className="w-full bg-white border border-gray-200 text-gray-600 py-4 rounded-2xl font-bold"
        >
          다른 추천 보기
        </button>
        <button
          onClick={onShowList}
          className="w-full bg-white border border-emerald-300 text-emerald-600 py-4 rounded-2xl font-bold"
        >
          후보 직접 보기
        </button>
      </div>
    </div>
  )
}
