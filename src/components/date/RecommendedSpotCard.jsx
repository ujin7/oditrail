import { formatCongestionRate, getCongestionColor, getCongestionLabel } from '../../utils/congestion'

export default function RecommendedSpotCard({ selectedDate, spot, onConfirm, onRandom, onShowList }) {
  if (!spot) return null

  return (
    <div>
      <h2 className="mb-3 text-sm font-black text-[#075f5b]">
        {selectedDate} 추천 중심 관광지
      </h2>

      <div className={`mb-4 rounded-[28px] border border-[#F4E8D9] p-5 shadow-[0_10px_22px_rgba(48,43,41,0.06)] ${getCongestionColor(spot.cnctrRate)}`}>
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
          className="flex h-16 w-full items-center justify-center rounded-2xl bg-[#075f5b] px-4 py-4 font-black text-white shadow-lg shadow-[#075f5b]/15 transition-colors hover:bg-[#044744]"
        >
          이 추천으로 코스 생성
        </button>
        <button
          onClick={onRandom}
          className="w-full rounded-2xl border border-[#F4E8D9] bg-white py-4 font-black text-[#6f6259] transition-colors hover:border-[#cfe3d9] hover:bg-[#eef6f1]"
        >
          다른 추천 보기
        </button>
        <button
          onClick={onShowList}
          className="w-full rounded-2xl border border-[#cfe3d9] bg-white py-4 font-black text-[#075f5b] transition-colors hover:bg-[#eef6f1]"
        >
          후보 직접 보기
        </button>
      </div>
    </div>
  )
}
