import { getCongestionColor, getCongestionLabel } from '../../utils/congestion'

export default function DateChoiceGrid({ calendar = [], selectedDate, onSelect }) {
  return (
    <>
      <h3 className="text-sm font-semibold text-gray-500 mb-3">직접 날짜 선택</h3>
      <div className="grid grid-cols-3 gap-2 mb-5">
        {calendar.map(item => (
          <button
            key={item.baseYmd}
            onClick={() => onSelect(item)}
            className={`rounded-xl p-3 text-center transition-all ${getCongestionColor(item.cnctrRate)} ${
              selectedDate?.baseYmd === item.baseYmd ? 'ring-2 ring-offset-1 ring-emerald-700' : ''
            }`}
          >
            <p className="text-xs opacity-80">{item.baseYmd.slice(4, 6)}/{item.baseYmd.slice(6, 8)}</p>
            <p className="text-sm font-bold mt-1">{getCongestionLabel(item.cnctrRate)}</p>
            <p className="text-xs opacity-80">{item.cnctrRate}%</p>
          </button>
        ))}
      </div>
    </>
  )
}
