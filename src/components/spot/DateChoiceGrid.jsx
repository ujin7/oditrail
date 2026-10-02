import { getCongestionColor, getCongestionLabel, hasCongestionRate } from '../../utils/congestion'

export default function DateChoiceGrid({
  calendar = [],
  selectedDate,
  recommendedDate,
  onSelect,
}) {
  const hasCongestionData = calendar.some(item => item.availableCount > 0)

  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-sm font-black text-[#075f5b]">직접 날짜 선택</h3>
        {hasCongestionData ? (
          <div className="flex shrink-0 items-center gap-2 text-[11px] font-bold text-[#8a817a]">
            <span>🟢 여유</span>
            <span>🟡 보통</span>
            <span>🔴 혼잡</span>
          </div>
        ) : (
          <p className="text-[11px] font-bold text-[#8a817a]">혼잡도 없이 날짜만 선택해요</p>
        )}
      </div>

      <div className="mb-5 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5 lg:gap-3">
        {calendar.map(item => {
          const selected = selectedDate?.baseYmd === item.baseYmd
          const hasRate = hasValidCongestionRate(item)
          const recommended = hasRate && recommendedDate?.baseYmd === item.baseYmd
          const label = hasRate ? getCongestionLabel(item.averageRate) : '혼잡도 정보 없음'
          const title = hasRate ? `종합 혼잡도 ${getCongestionLabel(item.averageRate)}` : '혼잡도 데이터 없음'
          const colorClass = hasRate
            ? getCongestionColor(item.averageRate)
            : 'border-[#F4E8D9] bg-white text-[#6f6259] hover:border-[#cfe3d9] hover:bg-[#eef6f1]'

          return (
            <button
              key={item.baseYmd}
              onClick={() => onSelect(item)}
              title={title}
              aria-pressed={selected}
              className={`relative min-h-[92px] rounded-2xl p-3 text-center shadow-[0_10px_22px_rgba(48,43,41,0.05)] transition-all hover:-translate-y-0.5 ${colorClass} ${
                selected ? 'border border-[#075f5b] ring-2 ring-[#075f5b]/15 ring-offset-1' : 'border'
              }`}
            >
              {recommended && (
                <span className="absolute right-1.5 top-1.5 rounded-full bg-[#fff1d8] px-1.5 py-0.5 text-[10px] font-black text-[#7a4b20]">
                  추천
                </span>
              )}
              {selected && (
                <span className="absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#075f5b] text-[11px] font-black text-white">
                  ✓
                </span>
              )}
              <p className="text-xs font-black opacity-80">{item.baseYmd.slice(4, 6)}/{item.baseYmd.slice(6, 8)}</p>
              <p className="mt-3 text-sm font-black">{label}</p>
            </button>
          )
        })}
      </div>
    </>
  )
}

function hasValidCongestionRate(item) {
  if (item?.isFallbackDate) return false
  return hasCongestionRate(item?.averageRate)
}
