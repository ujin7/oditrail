export default function AuxiliarySpotNotice() {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 mb-4">
      <p className="text-sm font-semibold text-amber-800">
        선택한 관광지는 보조 방문지로 포함했어요.
      </p>
      <p className="text-xs text-amber-700 mt-1">
        코스는 연관 관광지 API를 기반으로 구성하고, 부족한 경우 같은 지역 관광지로 보충합니다.
      </p>
    </div>
  )
}
