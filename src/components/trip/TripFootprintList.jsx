import { useState } from 'react'
import { getCourseItemId } from '../../utils/course'
import { getCourseItemTone, getSummaryItemLabel } from '../../utils/tripSummary'
import { getDisplayCourseItemName } from '../../utils/spotName'
import { getCourseItemThumbnailInfo } from '../../utils/tripImages'

export default function TripFootprintList({
  title = '함께 걸은 발자취',
  items = [],
  emptyMessage = '방문 기록이 없습니다.',
  experienceRecords = [],
  className = '',
  variant = 'default',
}) {
  const isTimeline = variant === 'timeline'
  const [expandedItemId, setExpandedItemId] = useState(null)

  function getRecord(item) {
    const itemId = getCourseItemId(item)
    return experienceRecords.find(record => record?.itemId === itemId) || null
  }

  function toggleRecord(itemId) {
    setExpandedItemId(previous => previous === itemId ? null : itemId)
  }

  return (
    <section className={className}>
      <div className={isTimeline ? 'flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between' : ''}>
        <p className="text-sm font-black text-gray-900">{title}</p>
        {isTimeline && items.length > 0 && (
          <p className="text-xs font-bold text-gray-400">{items.length}개의 시간</p>
        )}
      </div>
      <div className={isTimeline ? 'relative mt-3 flex flex-col sm:mt-4 sm:grid sm:gap-2.5 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(122px,1fr))]' : 'mt-4 flex flex-col gap-2'}>
        {items.map((item, index) => {
          const itemId = getCourseItemId(item) || getItemKey(item, index)
          const record = getRecord(item)

          return (
            <TripFootprintItem
              key={getItemKey(item, index)}
              item={item}
              index={index}
              compact={isTimeline}
              record={record}
              expanded={Boolean(record && expandedItemId === itemId)}
              onToggle={record ? () => toggleRecord(itemId) : undefined}
            />
          )
        })}
        {items.length === 0 && (
          <p className="py-4 text-center text-sm text-gray-400">{emptyMessage}</p>
        )}
      </div>
    </section>
  )
}

function TripFootprintItem({ item, index, compact = false, expanded = false, onToggle, record = null }) {
  const thumbnail = getCourseItemThumbnailInfo(item)
  const hasRecord = Boolean(record)
  const interactiveProps = hasRecord ? {
    role: 'button',
    tabIndex: 0,
    onClick: onToggle,
    onKeyDown: event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onToggle()
      }
    },
  } : {}

  if (compact) {
    return (
      <div
        className={`relative min-w-0 py-2 pl-9 before:absolute before:left-3 before:top-0 before:h-full before:w-px before:bg-[#F4E8D9] first:before:top-3 last:before:h-3 sm:rounded-2xl sm:border sm:border-[#F4E8D9] sm:bg-white/70 sm:px-3 sm:py-2.5 sm:pl-3 sm:shadow-[0_8px_18px_rgba(48,43,41,0.04)] sm:before:hidden ${hasRecord ? 'cursor-pointer hover:border-[#cfe3d9] hover:bg-[#FFFAF5]' : ''}`}
        {...interactiveProps}
      >
        <div className="flex items-start gap-2">
          <span className="absolute left-0 top-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#d8eee5] bg-[#FFFAF5] text-[11px] font-black text-emerald-600 sm:static sm:border-0 sm:bg-emerald-50">
            {index + 1}
          </span>
          {thumbnail.url && (
            <img
              src={thumbnail.url}
              alt=""
              className={`h-12 w-14 shrink-0 rounded-xl bg-[#eef6f1] ${thumbnail.isFallback ? 'object-contain' : 'object-cover'}`}
              loading="lazy"
              decoding="async"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex min-w-0 flex-wrap items-center gap-1.5">
              {item.timeLabel && <p className="shrink-0 text-[11px] font-black text-gray-400">{item.timeLabel}</p>}
              <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-black ${getCourseItemTone(item)}`}>
                {getSummaryItemLabel(item)}
              </span>
            </div>
            <p className="line-clamp-2 text-sm font-black leading-snug text-gray-800">{getItemName(item)}</p>
            {hasRecord && <RecordSummary record={record} expanded={expanded} />}
          </div>
        </div>
        {expanded && <RecordDetails record={record} />}
      </div>
    )
  }

  return (
    <div
      className={`rounded-2xl border border-gray-100 bg-white px-4 py-3 ${hasRecord ? 'cursor-pointer hover:border-[#cfe3d9] hover:bg-[#FFFAF5]' : ''}`}
      {...interactiveProps}
    >
      <div className="flex gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-black text-emerald-600">
          {index + 1}
        </span>
        {thumbnail.url && (
          <img
            src={thumbnail.url}
            alt=""
            className={`h-12 w-16 shrink-0 rounded-xl bg-[#eef6f1] ${thumbnail.isFallback ? 'object-contain' : 'object-cover'}`}
            loading="lazy"
            decoding="async"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-gray-800">{getItemName(item)}</p>
              {item.timeLabel && <p className="mt-1 text-xs text-gray-400">{item.timeLabel}</p>}
              {hasRecord && <RecordSummary record={record} expanded={expanded} />}
            </div>
            <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-bold ${getCourseItemTone(item)}`}>
              {getSummaryItemLabel(item)}
            </span>
          </div>
        </div>
      </div>
      {expanded && <RecordDetails record={record} />}
    </div>
  )
}

function RecordSummary({ expanded, record }) {
  const missionStats = getMissionStats(record)
  const hasAnswer = Boolean(record?.answer)

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {missionStats.label && (
        <span className="rounded-full bg-[#eef6f1] px-2 py-1 text-[11px] font-black text-[#075f5b]">
          {missionStats.label}
        </span>
      )}
      {(record?.question || hasAnswer) && (
        <span className={`rounded-full px-2 py-1 text-[11px] font-black ${hasAnswer ? 'bg-[#F4E8D9] text-[#88644F]' : 'bg-gray-100 text-gray-400'}`}>
          답변 {hasAnswer ? '있음' : '없음'}
        </span>
      )}
      <span className="rounded-full bg-white px-2 py-1 text-[11px] font-black text-gray-400">
        {expanded ? '접기' : '기록 보기'}
      </span>
    </div>
  )
}

function RecordDetails({ record }) {
  const hasMissionRecord = Boolean(record?.mission || Object.keys(record?.missionProgress || {}).length > 0)
  const hasQuestionRecord = Boolean(record?.question || record?.answer)

  return (
    <div className="mt-3 rounded-2xl border border-[#F4E8D9] bg-white/86 px-3 py-3 text-left">
      {hasMissionRecord && (
        <div>
          <p className="text-xs font-black text-[#075f5b]">라온의 작은 미션</p>
          {record?.missionSteps?.length > 0 ? (
            <div className="mt-2 grid gap-1.5">
              {record.missionSteps.map((step, index) => {
                const completed = Boolean(record.missionProgress?.[index])

                return (
                  <div key={`${step}-${index}`} className="flex items-start gap-2 rounded-xl bg-[#FFFAF5] px-3 py-2">
                    <span className={`mt-0.5 rounded-full px-2 py-0.5 text-[10px] font-black ${completed ? 'bg-[#075f5b] text-white' : 'bg-gray-100 text-gray-400'}`}>
                      {completed ? '완료' : '미완료'}
                    </span>
                    <p className={`min-w-0 text-xs font-semibold leading-relaxed ${completed ? 'text-[#8a817a] line-through decoration-[#b8aaa1]' : 'text-[#3f342c]'}`}>
                      {step}
                    </p>
                  </div>
                )
              })}
            </div>
          ) : record?.mission ? (
            <p className="mt-2 rounded-xl bg-[#FFFAF5] px-3 py-2 text-xs font-semibold leading-relaxed text-[#3f342c]">
              {record.mission}
            </p>
          ) : (
            <p className="mt-2 text-xs font-bold text-gray-400">저장된 미션 체크 기록이 있어요.</p>
          )}
        </div>
      )}

      {hasQuestionRecord && (
        <div className={hasMissionRecord ? 'mt-3 border-t border-[#F4E8D9] pt-3' : ''}>
          <p className="text-xs font-black text-[#075f5b]">라온의 질문</p>
          {record.question && (
            <p className="mt-1 text-xs font-semibold leading-relaxed text-[#3f342c]">{record.question}</p>
          )}
          {record.answer ? (
            <p className="mt-2 rounded-xl bg-[#eef6f1] px-3 py-2 text-xs font-bold leading-relaxed text-[#302B29]">
              {record.answer}
            </p>
          ) : (
            <p className="mt-2 text-xs font-bold text-gray-400">저장된 답변이 없어요.</p>
          )}
        </div>
      )}
    </div>
  )
}

function getMissionStats(record) {
  if (!record?.mission && Object.keys(record?.missionProgress || {}).length === 0) return { label: '' }

  const total = record.missionSteps?.length || 0
  if (!total) return { label: '미션 기록' }

  const completed = record.missionSteps.filter((_, index) => Boolean(record.missionProgress?.[index])).length
  return { label: `미션 ${completed}/${total}` }
}

function getItemKey(item, index) {
  return item.id || item.rlteTatsCd || item.name || item.rlteTatsNm || index
}

function getItemName(item) {
  return getDisplayCourseItemName(item) || '이름 없는 장소'
}
