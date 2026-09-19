import { getDisplayCourseItemName } from '../../utils/spotName'

export default function CourseProgressCard({ item, progressLabel, isLast }) {
  const displayName = getDisplayCourseItemName(item)

  return (
    <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-gray-400">현재 장소</p>
          <p className="text-lg font-bold text-gray-800 mt-1">{displayName}</p>
          <p className="text-sm text-gray-500 mt-1">
            {progressLabel}
            {item.timeLabel ? ` · ${item.timeLabel}` : ''}
          </p>
        </div>
        <span className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full text-xs font-bold shrink-0">
          {isLast ? '마지막 장소' : '진행중'}
        </span>
      </div>
    </section>
  )
}
