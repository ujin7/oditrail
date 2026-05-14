import { getCongestionColor, getCongestionLabel } from '../../utils/congestion'

export default function DateChoiceGrid({ calendar = [], selectedDate, recommendedDate, onSelect }) {
  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-gray-500">직접 날짜 선택</h3>
        <div className="flex shrink-0 items-center gap-2 text-[11px] font-bold text-gray-400">
          <span>🟢 여유</span>
          <span>🟡 보통</span>
          <span>🔴 혼잡</span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 mb-5">
        {calendar.map(item => {
          const selected = selectedDate?.baseYmd === item.baseYmd
          const recommended = recommendedDate?.baseYmd === item.baseYmd

          return (
            <button
              key={item.baseYmd}
              onClick={() => onSelect(item)}
              title={`혼잡도 ${formatRate(item.cnctrRate)}`}
              aria-pressed={selected}
              className={`relative rounded-xl p-3 text-center transition-all ${getCongestionColor(item.cnctrRate)} ${
                selected ? 'ring-2 ring-offset-1 ring-emerald-800 border border-emerald-800' : 'border border-transparent'
              }`}
            >
              {recommended && (
                <span className="absolute right-1.5 top-1.5 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-amber-950">
                  추천
                </span>
              )}
              {selected && (
                <span className="absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-800 text-[11px] font-black text-white">
                  ✓
                </span>
              )}
              <p className="text-xs opacity-80">{item.baseYmd.slice(4, 6)}/{item.baseYmd.slice(6, 8)}</p>
              <p className="text-sm font-bold mt-1">{getCongestionLabel(item.cnctrRate)}</p>
            </button>
          )
        })}
      </div>
    </>
  )
}

function formatRate(rate) {
  if (rate === null || rate === undefined) return '확인 중'
  return `${Number(rate).toFixed(1)}%`
}
