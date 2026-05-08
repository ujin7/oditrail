export default function AudioCenterSpotCard({
  centerSpot,
  regionName,
  canChange,
  onNextCenterSpot,
}) {
  if (!centerSpot) return null

  return (
    <div className="bg-white border border-emerald-100 rounded-2xl px-5 py-4 mb-4 shadow-sm">
      <p className="text-xs text-emerald-600 font-semibold mb-1">오디오 중심 관광지</p>
      <p className="text-lg font-bold text-gray-800">{centerSpot.tAtsNm}</p>
      <p className="text-sm text-gray-500">{centerSpot.regionName || regionName}</p>
      {canChange && (
        <button onClick={onNextCenterSpot} className="text-sm text-emerald-600 font-semibold mt-3">
          다른 추천 보기
        </button>
      )}
    </div>
  )
}
