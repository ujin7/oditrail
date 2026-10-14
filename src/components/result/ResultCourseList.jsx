import { useRef, useState } from 'react'
import { findPlayableAudioSpot } from '../../api/audioSpots'
import { getCourseCategoryLabel, isMealItem, isRestItem } from '../../utils/course'
import { getCourseItemThumbnailInfo } from '../../utils/tripImages'
import { getDisplayCourseItemName } from '../../utils/spotName'

export default function ResultCourseList({ course = [], onMoveItem, onOpenDetail, onReorderItem, onRemoveItem }) {
  const [openMenuId, setOpenMenuId] = useState('')
  const [dragState, setDragState] = useState(null)
  const dragRef = useRef(null)

  if (course.length === 0) {
    return (
      <p className="ot-empty text-sm font-bold text-[#8a817a]">
        코스 데이터를 찾지 못했습니다.
      </p>
    )
  }

  function handleDragStart(event, index) {
    if (!onReorderItem || course.length < 2) return

    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture?.(event.pointerId)

    dragRef.current = {
      fromIndex: index,
      overIndex: index,
      pointerId: event.pointerId,
    }
    setOpenMenuId('')
    setDragState({ fromIndex: index, overIndex: index })
  }

  function handleDragMove(event) {
    if (!dragRef.current) return

    event.preventDefault()
    const target = document.elementFromPoint(event.clientX, event.clientY)
    const itemElement = target?.closest?.('[data-course-index]')
    const overIndex = Number(itemElement?.getAttribute('data-course-index'))

    if (!Number.isInteger(overIndex) || overIndex < 0 || overIndex >= course.length) return
    if (overIndex === dragRef.current.overIndex) return

    dragRef.current.overIndex = overIndex
    setDragState(current => current ? { ...current, overIndex } : current)
  }

  function handleDragEnd(event) {
    if (!dragRef.current) return

    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.releasePointerCapture?.(dragRef.current.pointerId)

    const { fromIndex, overIndex } = dragRef.current
    dragRef.current = null
    setDragState(null)
    onReorderItem?.(fromIndex, overIndex)
  }

  function handleDragCancel(event) {
    if (!dragRef.current) return

    event.currentTarget.releasePointerCapture?.(dragRef.current.pointerId)
    dragRef.current = null
    setDragState(null)
  }

  return (
    <ol className="relative flex flex-col gap-2.5 before:absolute before:left-4 before:top-8 before:bottom-8 before:w-0.5 before:bg-[#cfe3d9] sm:before:left-5 lg:gap-3">
      {course.map((item, idx) => {
        const hasAudio = Boolean(findPlayableAudioSpot(item.rlteTatsNm))
        const displayName = getDisplayCourseItemName(item)
        const thumbnail = getCourseItemThumbnailInfo(item)
        const imageUrl = thumbnail.url
        const description = getCourseItemDescription(item, { hasAudio })
        const menuId = item.rlteTatsCd || `${item.rlteTatsNm}-${idx}`
        const isMenuOpen = openMenuId === menuId
        const isDragging = dragState?.fromIndex === idx
        const isDropTarget = dragState?.overIndex === idx && dragState?.fromIndex !== idx

        return (
          <li
            key={menuId}
            data-course-index={idx}
            className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-2.5 sm:grid-cols-[2.5rem_minmax(0,1fr)] lg:gap-3"
          >
            <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#075f5b] text-sm font-black text-white shadow-[0_6px_14px_rgba(7,95,91,0.25)] sm:h-10 sm:w-10">
              {item.order || idx + 1}
            </div>

            <article className={`relative min-w-0 rounded-[var(--radius-card)] border bg-white/82 p-1.5 shadow-[0_8px_18px_rgba(48,43,41,0.04)] transition-all hover:border-[#cfe3d9] hover:bg-white/96 lg:p-2.5 ${
              isDropTarget
                ? 'border-[#075f5b] ring-2 ring-[#bfe3d5]'
                : isDragging
                  ? 'border-[#bfe3d5] opacity-70'
                  : 'border-[#F4E8D9]'
            }`}>
              <div className="grid min-w-0 grid-cols-[3.75rem_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[4.25rem_minmax(0,1fr)_auto] lg:grid-cols-[5.35rem_minmax(0,1fr)_auto] lg:gap-3">
                <button
                  type="button"
                  onClick={() => onOpenDetail(idx)}
                  className="h-14 overflow-hidden rounded-xl bg-[#eef6f1] lg:h-20"
                  aria-label={`${displayName} 상세 보기`}
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt=""
                      className={`h-full w-full ${thumbnail.isFallback ? 'object-contain' : 'object-cover'}`}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <CourseImagePlaceholder item={item} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenDetail(idx)}
                  className="min-w-0 text-left"
                >
                  <p className="text-[11px] font-black text-[#8a817a] lg:text-xs">
                    {getMetaLabel(item)}
                  </p>
                  <h3 className="mt-0.5 line-clamp-2 text-sm font-black leading-snug text-[#302B29] lg:text-base">
                    {displayName}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs font-semibold leading-relaxed text-[#6f6259] sm:line-clamp-2 lg:text-[13px]">
                    {description}
                  </p>
                </button>

                <div className="col-span-2 flex shrink-0 items-center justify-end gap-1 sm:col-span-1 sm:gap-1.5">
                  {hasAudio && (
                    <button
                      type="button"
                      onClick={() => onOpenDetail(idx)}
                      className="ot-btn ot-btn-ghost hidden min-h-0 rounded-full bg-[#eef6f1] px-3 py-2 text-xs sm:inline-flex lg:px-2.5"
                    >
                      오디오 듣기
                    </button>
                  )}
                  {onReorderItem && course.length > 1 && (
                    <button
                      type="button"
                      onPointerDown={event => handleDragStart(event, idx)}
                      onPointerMove={handleDragMove}
                      onPointerUp={handleDragEnd}
                      onPointerCancel={handleDragCancel}
                      className="flex h-8 w-8 touch-none items-center justify-center rounded-full bg-[#eef6f1] text-[#075f5b] shadow-[0_6px_16px_rgba(48,43,41,0.1)] transition-colors hover:bg-[#dceee7] sm:h-9 sm:w-9"
                      aria-label={`${displayName} drag to reorder`}
                    >
                      <DragHandleIcon className="h-4 w-4" />
                    </button>
                  )}
                  {(onMoveItem || onRemoveItem) && (
                    <button
                      type="button"
                      onClick={() => setOpenMenuId(isMenuOpen ? '' : menuId)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg font-black text-[#6f6259] shadow-[0_6px_16px_rgba(48,43,41,0.12)] transition-colors hover:bg-[#f3f0ec] hover:text-[#075f5b] sm:h-9 sm:w-9"
                      aria-expanded={isMenuOpen}
                      aria-label={`${displayName} 코스 편집 메뉴`}
                    >
                      ⋮
                    </button>
                  )}
                </div>
              </div>

              {isMenuOpen && (
                <CourseItemMenu
                  canMoveDown={idx < course.length - 1}
                  canMoveUp={idx > 0}
                  canRemove={Boolean(onRemoveItem && course.length > 1)}
                  displayName={displayName}
                  onMoveDown={() => {
                    onMoveItem?.(idx, 1)
                    setOpenMenuId('')
                  }}
                  onMoveUp={() => {
                    onMoveItem?.(idx, -1)
                    setOpenMenuId('')
                  }}
                  onRemove={() => {
                    onRemoveItem?.(idx)
                    setOpenMenuId('')
                  }}
                />
              )}
            </article>
          </li>
        )
      })}
    </ol>
  )
}

function CourseItemMenu({
  canMoveDown,
  canMoveUp,
  canRemove,
  displayName,
  onMoveDown,
  onMoveUp,
  onRemove,
}) {
  return (
    <div className="absolute right-3 top-[calc(100%-0.5rem)] z-20 w-44 overflow-hidden rounded-2xl border border-[#F4E8D9] bg-white text-left shadow-[0_18px_36px_rgba(48,43,41,0.16)]">
      <button
        type="button"
        onClick={onMoveUp}
        disabled={!canMoveUp}
        className="block w-full px-4 py-3 text-left text-xs font-black text-[#6f6259] transition-colors hover:bg-[#eef6f1] disabled:cursor-not-allowed disabled:text-[#c9c0ba]"
        aria-label={`${displayName} 위로 이동`}
      >
        위로 이동
      </button>
      <button
        type="button"
        onClick={onMoveDown}
        disabled={!canMoveDown}
        className="block w-full px-4 py-3 text-left text-xs font-black text-[#6f6259] transition-colors hover:bg-[#eef6f1] disabled:cursor-not-allowed disabled:text-[#c9c0ba]"
        aria-label={`${displayName} 아래로 이동`}
      >
        아래로 이동
      </button>
      {canRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="block w-full border-t border-[#F4E8D9] px-4 py-3 text-left text-xs font-black text-red-500 transition-colors hover:bg-red-50"
        >
          코스에서 빼기
        </button>
      )}
    </div>
  )
}

function CourseImagePlaceholder({ item }) {
  const placeholder = getImagePlaceholder(item)

  return (
    <div className={`flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br ${placeholder.className}`}>
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/82 text-[#075f5b] shadow-[0_8px_18px_rgba(48,43,41,0.08)] lg:h-10 lg:w-10">
        <placeholder.Icon className="h-5 w-5 lg:h-5 lg:w-5" />
      </div>
      <span className="text-[11px] font-black text-[#075f5b]">{placeholder.label}</span>
    </div>
  )
}

function getImagePlaceholder(item = {}) {
  const groupCode = item.kakaoCategoryGroupCode || item.categoryGroupCode
  const categoryText = [
    item.rlteTatsNm,
    item.name,
    item.title,
    item.rlteCtgryLclsNm,
    item.rlteCtgryMclsNm,
    item.kakaoCategoryName,
    item.category,
    item.categoryName,
  ].filter(Boolean).join(' ')

  if (groupCode === 'CE7' || /카페|커피|찻집|디저트/.test(categoryText)) {
    return {
      Icon: CoffeeIcon,
      label: '카페',
      className: 'from-[#eef6f1] to-[#f4e8d9]',
    }
  }

  if (groupCode === 'FD6' || isMealItem(item) || /식당|음식|맛집|한식|중식|일식|양식|분식|레스토랑/.test(categoryText)) {
    return {
      Icon: UtensilsIcon,
      label: '식당',
      className: 'from-[#fff7e9] to-[#eef6f1]',
    }
  }

  if (isRestItem(item)) {
    return {
      Icon: CoffeeIcon,
      label: '카페',
      className: 'from-[#eef6f1] to-[#f4e8d9]',
    }
  }

  if (groupCode === 'AT4' || /관광|명소|문화|역사|자연|여행/.test(categoryText)) {
    return {
      Icon: MapPinIcon,
      label: '관광지',
      className: 'from-[#edf7f5] to-[#fffaf5]',
    }
  }

  return {
    Icon: MapPinIcon,
    label: '장소',
    className: 'from-[#f3f0ec] to-[#eef6f1]',
  }
}

function UtensilsIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 3v7M4.5 3v7M9.5 3v7M4.5 10h5M7 10v11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 3c2 1.4 3.5 3.8 3.5 6.8 0 2.7-1.3 4.7-3.5 5.4V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CoffeeIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 8h11v5a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M7 3v2M11 3v2M15 3v2M4 21h15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function MapPinIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function DragHandleIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function getMetaLabel(item) {
  return [
    item.timeLabel,
    getCourseCategoryLabel(item.rlteCtgryLclsNm),
    item.rlteCtgryMclsNm,
  ].filter(Boolean).join(' · ')
}

function getCourseItemDescription(item, { hasAudio }) {
  if (item.experienceContent?.summary) return item.experienceContent.summary
  if (item.experienceContent?.intro) return item.experienceContent.intro
  if (item.experienceContent?.description) return item.experienceContent.description
  if (item.address) return item.address
  if (isMealItem(item)) return '여행 중간에 쉬어 가며 식사하기 좋은 시간이에요.'
  if (isRestItem(item)) return '잠시 숨을 고르고 다음 장소로 이어가기 좋아요.'
  if (hasAudio) return '장소에 담긴 이야기를 오디오로 들으며 둘러보세요.'
  return '라온이 오늘 동선에 맞춰 추천한 방문 장소예요.'
}
