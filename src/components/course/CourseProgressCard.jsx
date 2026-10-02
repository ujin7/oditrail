import { getDisplayCourseItemName } from '../../utils/spotName'

export default function CourseProgressCard({ item, progressLabel, isLast }) {
  const displayName = getDisplayCourseItemName(item)

  return (
    <section className="mb-4 rounded-2xl border border-[#F4E8D9] bg-white/88 px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#8a817a]">현재 장소</p>
          <p className="mt-1 text-lg font-black text-[#302B29]">{displayName}</p>
          <p className="mt-1 text-sm font-semibold text-[#6f6259]">
            {progressLabel}
            {item.timeLabel ? ` · ${item.timeLabel}` : ''}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#eef6f1] px-3 py-1.5 text-xs font-black text-[#075f5b]">
          {isLast ? '마지막 장소' : '진행중'}
        </span>
      </div>
    </section>
  )
}
