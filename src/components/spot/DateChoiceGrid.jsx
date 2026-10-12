import { getCongestionLabel, hasCongestionRate } from '../../utils/congestion'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

export default function DateChoiceGrid({
  calendar = [],
  selectedDate,
  recommendedDate,
  onSelect,
}) {
  const hasCongestionData = calendar.some(item => item.availableCount > 0)
  const monthDate = parseBaseYmd(calendar[0]?.baseYmd || selectedDate?.baseYmd || recommendedDate?.baseYmd)
  const monthLabel = monthDate
    ? `${monthDate.getFullYear()}년 ${monthDate.getMonth() + 1}월`
    : '방문 날짜'
  const leadingBlankCount = monthDate ? monthDate.getDay() : 0

  return (
    <section className="ot-card mb-5 overflow-hidden px-3 py-4 sm:px-5 sm:py-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F4E8D9] bg-white text-[#075f5b] shadow-sm disabled:opacity-45"
          aria-label="이전 달"
          disabled
        >
          ‹
        </button>
        <div className="min-w-0 text-center">
          <h3 className="text-base font-black text-[#302B29]">{monthLabel}</h3>
          <p className="mt-1 text-[11px] font-bold text-[#8a817a]">
            {hasCongestionData ? '혼잡도와 추천 여부를 함께 확인하세요' : '혼잡도 없이 날짜만 선택할 수 있어요'}
          </p>
        </div>
        <button
          type="button"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F4E8D9] bg-white text-[#075f5b] shadow-sm disabled:opacity-45"
          aria-label="다음 달"
          disabled
        >
          ›
        </button>
      </div>

      <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-black text-[#6f6259]">
        {WEEKDAYS.map(day => (
          <span key={day} className="py-1">{day}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {Array.from({ length: leadingBlankCount }, (_, index) => (
          <span key={`blank-${index}`} aria-hidden="true" />
        ))}

        {calendar.map(item => {
          const selected = selectedDate?.baseYmd === item.baseYmd
          const hasRate = hasValidCongestionRate(item)
          const recommended = hasRate && recommendedDate?.baseYmd === item.baseYmd
          const label = hasRate ? getCongestionLabel(item.averageRate) : '정보 없음'
          const title = hasRate ? `종합 혼잡도 ${label}` : '혼잡도 데이터 없음'
          const indicatorClass = hasRate ? getCongestionIndicatorClass(item.averageRate) : 'bg-[#d8d2cc]'

          return (
            <button
              key={item.baseYmd}
              onClick={() => onSelect(item)}
              title={title}
              aria-pressed={selected}
              style={selected ? {
                backgroundColor: '#075f5b',
                borderColor: '#075f5b',
                color: '#ffffff',
              } : undefined}
              className={`relative flex aspect-square min-h-0 flex-col items-center justify-center rounded-2xl border px-1 text-center transition-all hover:-translate-y-0.5 hover:border-[#cfe3d9] ${
                selected
                  ? 'shadow-[0_10px_22px_rgba(7,95,91,0.22)] hover:bg-[#075f5b]'
                  : 'border-[#F4E8D9] bg-white text-[#302B29] shadow-[0_8px_18px_rgba(48,43,41,0.04)] hover:bg-[#eef6f1]'
              }`}
            >
              {recommended && (
                <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#f7b731] text-[9px] font-black leading-none text-white">
                  ★
                </span>
              )}
              <span className={`text-sm font-black leading-none sm:text-base ${selected ? 'text-white' : 'text-[#302B29]'}`}>
                {Number(item.baseYmd.slice(6, 8))}
              </span>
              <span className={`mt-1 h-1.5 w-1.5 rounded-full ${selected ? 'bg-white' : indicatorClass}`} />
              <span className={`mt-0.5 hidden max-w-full truncate text-[9px] font-black sm:block ${selected ? 'text-white/88' : 'text-[#8a817a]'}`}>
                {label}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[11px] font-bold text-[#6f6259]">
        {hasCongestionData ? (
          <>
            <LegendDot className="bg-[#15b981]" label="여유" />
            <LegendDot className="bg-[#f5a623]" label="보통" />
            <LegendDot className="bg-[#ef4444]" label="혼잡" />
            <LegendDot className="bg-[#f7b731]" label="추천" symbol="★" />
          </>
        ) : (
          <span>혼잡도 정보 없이 날짜만 선택해요</span>
        )}
      </div>
    </section>
  )
}

function LegendDot({ className, label, symbol }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`flex h-3 w-3 items-center justify-center rounded-full text-[8px] leading-none text-white ${className}`}>
        {symbol}
      </span>
      {label}
    </span>
  )
}

function hasValidCongestionRate(item) {
  if (item?.isFallbackDate) return false
  return hasCongestionRate(item?.averageRate)
}

function getCongestionIndicatorClass(rate) {
  const numericRate = Number(rate)
  if (!Number.isFinite(numericRate)) return 'bg-[#d8d2cc]'
  if (numericRate < 30) return 'bg-[#15b981]'
  if (numericRate < 65) return 'bg-[#f5a623]'
  return 'bg-[#ef4444]'
}

function parseBaseYmd(baseYmd = '') {
  const value = String(baseYmd)
  if (value.length < 8) return null
  const year = Number(value.slice(0, 4))
  const month = Number(value.slice(4, 6)) - 1
  const day = Number(value.slice(6, 8))
  if (![year, month, day].every(Number.isFinite)) return null
  return new Date(year, month, day)
}
