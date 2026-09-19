import { getCourseItemTone, getSummaryItemLabel } from '../../utils/tripSummary'
import { getDisplayCourseItemName } from '../../utils/spotName'

export default function TripFootprintList({
  title = '함께 걸은 발자취',
  items = [],
  emptyMessage = '방문 기록이 없습니다.',
  className = '',
}) {
  return (
    <section className={className}>
      <p className="text-sm font-black text-gray-900">{title}</p>
      <div className="mt-4 flex flex-col gap-2">
        {items.map((item, index) => (
          <TripFootprintItem key={getItemKey(item, index)} item={item} index={index} />
        ))}
        {items.length === 0 && (
          <p className="py-4 text-center text-sm text-gray-400">{emptyMessage}</p>
        )}
      </div>
    </section>
  )
}

function TripFootprintItem({ item, index }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-black text-emerald-600">
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-gray-800">{getItemName(item)}</p>
            {item.timeLabel && <p className="mt-1 text-xs text-gray-400">{item.timeLabel}</p>}
          </div>
          <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-bold ${getCourseItemTone(item)}`}>
            {getSummaryItemLabel(item)}
          </span>
        </div>
      </div>
    </div>
  )
}

function getItemKey(item, index) {
  return item.id || item.rlteTatsCd || item.name || item.rlteTatsNm || index
}

function getItemName(item) {
  return getDisplayCourseItemName(item) || '이름 없는 장소'
}
