import { getCourseItemTone, getSummaryItemLabel } from '../../utils/tripSummary'
import { getDisplayCourseItemName } from '../../utils/spotName'

export default function TripFootprintList({
  title = '함께 걸은 발자취',
  items = [],
  emptyMessage = '방문 기록이 없습니다.',
  className = '',
  variant = 'default',
}) {
  const isTimeline = variant === 'timeline'

  return (
    <section className={className}>
      <div className={isTimeline ? 'flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between' : ''}>
        <p className="text-sm font-black text-gray-900">{title}</p>
        {isTimeline && items.length > 0 && (
          <p className="text-xs font-bold text-gray-400">{items.length}개의 순간</p>
        )}
      </div>
      <div className={isTimeline ? 'relative mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(122px,1fr))]' : 'mt-4 flex flex-col gap-2'}>
        {items.map((item, index) => (
          <TripFootprintItem key={getItemKey(item, index)} item={item} index={index} compact={isTimeline} />
        ))}
        {items.length === 0 && (
          <p className="py-4 text-center text-sm text-gray-400">{emptyMessage}</p>
        )}
      </div>
    </section>
  )
}

function TripFootprintItem({ item, index, compact = false }) {
  if (compact) {
    return (
      <div className="relative min-w-0 rounded-2xl border border-[#F4E8D9] bg-white/70 px-3 py-2.5 shadow-[0_8px_18px_rgba(48,43,41,0.04)]">
        <div className="flex items-start gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-black text-emerald-600">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex min-w-0 flex-wrap items-center gap-1.5">
              {item.timeLabel && <p className="shrink-0 text-[11px] font-black text-gray-400">{item.timeLabel}</p>}
              <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-black ${getCourseItemTone(item)}`}>
                {getSummaryItemLabel(item)}
              </span>
            </div>
            <p className="line-clamp-2 text-sm font-black leading-snug text-gray-800">{getItemName(item)}</p>
          </div>
        </div>
      </div>
    )
  }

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
