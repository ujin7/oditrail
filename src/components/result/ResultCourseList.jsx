import { findPlayableAudioSpot } from '../../api/audioSpots'
import { getCourseCategoryLabel, isMealItem, isRestItem } from '../../utils/course'
import { getDisplayCourseItemName } from '../../utils/spotName'

export default function ResultCourseList({ course = [], onMoveItem, onOpenDetail, onRemoveItem }) {
  return (
    <>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-black text-[#075f5b]">추천 하루 코스</h2>
          <p className="mt-1 text-xs font-semibold text-[#6f6259]">
            순서를 바꾸거나 필요 없는 장소를 뺄 수 있어요.
          </p>
        </div>
        {course.length > 0 && (
          <span className="shrink-0 rounded-full bg-[#eef6f1] px-3 py-1.5 text-xs font-black text-[#075f5b]">
            {course.length}곳
          </span>
        )}
      </div>
      {course.length === 0 ? (
        <p className="mt-10 text-center text-sm font-bold text-[#8a817a]">
          코스 데이터를 찾지 못했습니다.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {course.map((item, idx) => {
            const hasAudio = !!findPlayableAudioSpot(item.rlteTatsNm)
            const reasonBadges = getCourseItemReasonBadges(item, { hasAudio })
            const displayName = getDisplayCourseItemName(item)

            return (
              <div key={item.rlteTatsCd || `${item.rlteTatsNm}-${idx}`} className="flex gap-3 items-start">
                <div className="flex flex-col items-center">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#cfe3d9] bg-white text-sm font-black text-[#075f5b]">
                    {item.order}
                  </span>
                  {idx < course.length - 1 && <div className="mt-1 h-6 w-0.5 bg-[#cfe3d9]" />}
                </div>

                <div className="mb-2 flex-1 rounded-2xl border border-[#F4E8D9] bg-white/88 px-4 py-3 text-left shadow-[0_10px_22px_rgba(48,43,41,0.05)] transition-colors active:bg-[#eef6f1]">
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(idx)}
                      className="min-w-0 text-left"
                    >
                      <span className="text-xs font-semibold text-[#8a817a]">
                        {item.timeLabel ? `${item.timeLabel} · ` : ''}
                        {getCourseCategoryLabel(item.rlteCtgryLclsNm)}
                        {item.rlteCtgryMclsNm ? ` · ${item.rlteCtgryMclsNm}` : ''}
                      </span>
                      <p className="mt-0.5 font-black text-[#302B29]">
                        {displayName}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {reasonBadges.map(badge => (
                          <span
                            key={badge.label}
                            className={`text-xs px-2 py-1 rounded-full font-medium ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        ))}
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[#8a817a]">
                        눌러서 공식 오디오와 DB 체험 해설을 확인하세요.
                      </p>
                    </button>
                    <div className="flex flex-wrap items-center justify-end gap-1.5 sm:flex-col sm:items-end">
                      {hasAudio && (
                        <span className="rounded-lg bg-[#eef6f1] px-3 py-1.5 text-xs font-black text-[#075f5b]">
                          공식 오디오
                        </span>
                      )}
                      {onMoveItem && course.length > 1 && (
                        <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#f3f0ec] p-1">
                          <button
                            type="button"
                            onClick={() => onMoveItem(idx, -1)}
                            disabled={idx === 0}
                            className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-white px-2 text-sm font-black text-[#6f6259] shadow-sm transition-colors hover:bg-[#F4E8D9] disabled:cursor-not-allowed disabled:bg-transparent disabled:text-[#b8aaa1] disabled:shadow-none"
                            aria-label={`${displayName} 위로 이동`}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveItem(idx, 1)}
                            disabled={idx === course.length - 1}
                            className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-white px-2 text-sm font-black text-[#6f6259] shadow-sm transition-colors hover:bg-[#F4E8D9] disabled:cursor-not-allowed disabled:bg-transparent disabled:text-[#b8aaa1] disabled:shadow-none"
                            aria-label={`${displayName} 아래로 이동`}
                          >
                            ↓
                          </button>
                        </div>
                      )}
                      {onRemoveItem && course.length > 1 && (
                        <button
                          type="button"
                          onClick={event => {
                            event.stopPropagation()
                            onRemoveItem(idx)
                          }}
                          className="h-8 rounded-lg bg-red-50 px-3 text-xs font-black text-red-400 transition-colors hover:bg-red-100 hover:text-red-500"
                        >
                          빼기
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

function getCourseItemReasonBadges(item, { hasAudio }) {
  const badges = []

  if (hasAudio) {
    badges.push({ label: '공식 오디오', className: 'bg-emerald-50 text-emerald-600' })
  }

  if (item.experienceContent) {
    badges.push({ label: '체험 콘텐츠', className: 'bg-teal-50 text-teal-600' })
  }

  if (item.rlteCtgryLclsNm === 'auxiliary') {
    badges.push({ label: '선택 관광지', className: 'bg-amber-50 text-amber-600' })
  } else if (isMealItem(item)) {
    badges.push({ label: '식사 구간', className: 'bg-orange-50 text-orange-600' })
  } else if (isRestItem(item)) {
    badges.push({ label: '휴식 구간', className: 'bg-sky-50 text-sky-600' })
  } else {
    badges.push({ label: '연관 관광지', className: 'bg-gray-100 text-gray-500' })
  }

  return badges
}
