import { findPlayableAudioSpot } from '../../api/audioSpots'
import { getCourseCategoryLabel, isMealItem, isRestItem } from '../../utils/course'

export default function ResultCourseList({ course = [], onOpenDetail }) {
  return (
    <>
      <h2 className="text-sm font-semibold text-gray-500 mb-4">추천 하루 코스</h2>
      {course.length === 0 ? (
        <p className="text-center text-gray-400 mt-10">
          코스 데이터를 찾지 못했습니다.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {course.map((item, idx) => {
            const hasAudio = !!findPlayableAudioSpot(item.rlteTatsNm)
            const reasonBadges = getCourseItemReasonBadges(item, { hasAudio })

            return (
              <div key={item.rlteTatsCd || `${item.rlteTatsNm}-${idx}`} className="flex gap-3 items-start">
                <div className="flex flex-col items-center">
                  <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 bg-white border border-emerald-200 text-emerald-600">
                    {item.order}
                  </span>
                  {idx < course.length - 1 && <div className="w-0.5 h-6 bg-emerald-200 mt-1" />}
                </div>

                <button
                  onClick={() => onOpenDetail(idx)}
                  className="flex-1 bg-white border border-gray-100 rounded-2xl px-4 py-3 shadow-sm mb-2 text-left active:bg-emerald-50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-gray-400">
                        {item.timeLabel ? `${item.timeLabel} · ` : ''}
                        {getCourseCategoryLabel(item.rlteCtgryLclsNm)}
                        {item.rlteCtgryMclsNm ? ` · ${item.rlteCtgryMclsNm}` : ''}
                      </span>
                      <p className="font-semibold mt-0.5 text-gray-800">
                        {item.rlteTatsNm}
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
                      <p className="text-xs text-gray-400 mt-1">
                        눌러서 공식 오디오와 DB 체험 해설을 확인하세요.
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {hasAudio && (
                        <span className="text-xs bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-lg font-medium">
                          공식 오디오
                        </span>
                      )}
                    </div>
                  </div>
                </button>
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
