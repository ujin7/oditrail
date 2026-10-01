import { useEffect, useState } from 'react'
import { getDisplaySpotName } from '../../utils/spotName'

const CATEGORY_PLACEHOLDERS = {
  history: {
    label: '역사',
    className: 'from-amber-100 via-yellow-50 to-orange-100 text-amber-900',
    loadImage: () => import('../../assets/spot-categories/history.webp'),
  },
  nature: {
    label: '자연',
    className: 'from-emerald-100 via-green-50 to-lime-100 text-emerald-900',
    loadImage: () => import('../../assets/spot-categories/nature.webp'),
  },
  culture: {
    label: '문화',
    className: 'from-indigo-100 via-violet-50 to-sky-100 text-indigo-900',
    loadImage: () => import('../../assets/spot-categories/culture.webp'),
  },
}

const categoryImageCache = new Map()

export default function SpotSelectItem({
  spot,
  onPreview,
  onSelect,
  selected = false,
  onToggle,
  imageUrl,
  regionName,
}) {
  const view = normalizeSpotView(spot, imageUrl, regionName)
  const placeholder = getCategoryPlaceholder(view.category)

  function handleClick() {
    onToggle?.(view.id)
    onSelect?.(spot)
  }

  function handlePreview(event) {
    event.stopPropagation()
    onPreview?.(spot)
  }

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border bg-white text-left shadow-sm transition-all ${
        selected
          ? 'border-[#075f5b] shadow-emerald-100 ring-2 ring-[#075f5b]/10'
          : 'border-gray-100 hover:border-emerald-100 hover:shadow-md'
      }`}
    >
      {selected && (
        <span className="absolute right-2.5 top-2.5 z-20 flex h-5 w-5 items-center justify-center rounded-full bg-[#075f5b] text-[11px] font-black text-white shadow-sm sm:right-3 sm:top-3 sm:h-6 sm:w-6 sm:text-xs">
          ✓
        </span>
      )}

      <button
        type="button"
        onClick={handleClick}
        aria-pressed={selected}
        className="flex min-h-24 w-full text-left sm:min-h-28"
      >
        <div className="relative w-20 shrink-0 overflow-hidden bg-gray-100 sm:w-28">
          {view.imageUrl ? (
            <img
              src={view.imageUrl}
              alt={view.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <CategoryPlaceholder placeholder={placeholder} />
          )}

        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center px-3 py-2.5 pr-8 sm:px-4 sm:py-3 sm:pr-10">
          <div>
            <p className="line-clamp-1 text-sm font-black leading-snug text-gray-900 sm:text-base">{view.name}</p>
            <p className="mt-0.5 line-clamp-1 text-[11px] font-semibold text-gray-400 sm:mt-1 sm:text-xs">{view.categoryLabel}</p>

            <div className="mt-2 flex flex-wrap items-center gap-1 sm:mt-3 sm:gap-1.5">
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-black sm:gap-1.5 sm:px-3 sm:py-1 sm:text-xs ${
                view.hasAudio ? 'bg-[#075f5b] text-white' : 'bg-gray-100 text-gray-400'
              }`}>
                <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
                {view.hasAudio ? '오디오' : '준비 중'}
              </span>
              <span className="inline-flex items-center rounded-full bg-gray-50 px-2 py-0.5 text-[11px] font-bold text-gray-500 sm:px-2.5 sm:py-1 sm:text-xs">
                {formatDuration(view.durationMin)}
              </span>
              {view.isUnesco && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-black text-amber-800 sm:px-2.5 sm:py-1 sm:text-xs">
                  ★ 세계유산
                </span>
              )}
            </div>
          </div>
        </div>
      </button>

      <div className="border-t border-gray-50 px-3 py-2 sm:px-4">
        <button
          type="button"
          onClick={handlePreview}
          className="inline-flex items-center justify-center rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-700 transition-colors hover:bg-emerald-100"
        >
          미리보기
        </button>
      </div>
    </article>
  )
}

function CategoryPlaceholder({ placeholder }) {
  const [imageUrl, setImageUrl] = useState(() => categoryImageCache.get(placeholder.label) || '')

  useEffect(() => {
    if (imageUrl) return undefined

    let cancelled = false
    const load = () => {
      placeholder.loadImage().then(module => {
        const nextImageUrl = module.default
        categoryImageCache.set(placeholder.label, nextImageUrl)
        if (!cancelled) setImageUrl(nextImageUrl)
      })
    }
    const idleCallback = window.requestIdleCallback
      ? window.requestIdleCallback(load, { timeout: 1200 })
      : window.setTimeout(load, 500)

    return () => {
      cancelled = true
      if (window.cancelIdleCallback && typeof idleCallback === 'number') {
        window.cancelIdleCallback(idleCallback)
      } else {
        window.clearTimeout(idleCallback)
      }
    }
  }, [imageUrl, placeholder])

  return (
    <div className={`relative h-full w-full overflow-hidden bg-gradient-to-br ${placeholder.className}`}>
      {imageUrl && (
        <img
          src={imageUrl}
          alt=""
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          decoding="async"
          fetchPriority="low"
          loading="lazy"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent" />
      <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-black text-gray-900 shadow-sm sm:text-[11px]">
        {placeholder.label}
      </span>
    </div>
  )
}

function normalizeSpotView(spot = {}, imageUrl, regionName) {
  const name = spot.name || spot.tAtsNm || spot.title || '이름 없는 관광지'
  const category = spot.category || spot.rlteCtgryLclsNm || spot.rlteCtgryMclsNm || ''

  return {
    id: String(spot.id || spot.tAtsCd || spot.tAtsNm || name),
    name: getDisplaySpotName(name, regionName || spot.regionName || spot.areaNm || spot.signguNm),
    category,
    categoryLabel: category || '경주 관광지',
    hasAudio: Boolean(spot.hasAudio || spot.audioSpot),
    isUnesco: Boolean(spot.isUnesco || spot.unesco || name.includes('유네스코') || name.includes('세계유산')),
    durationMin: normalizeDuration(spot.durationMin),
    imageUrl: imageUrl || spot.thumbnailUrl || spot.thumbnail_url || spot.experienceContent?.thumbnail_url || spot.imageUrl || spot.firstimage || spot.firstImage || '',
  }
}

function normalizeDuration(durationMin) {
  const duration = Number(durationMin)
  if (Number.isFinite(duration) && duration > 0) return duration
  return 60
}

function formatDuration(durationMin) {
  if (durationMin >= 60 && durationMin % 60 === 0) return `약 ${durationMin / 60}시간`
  if (durationMin > 60) return `약 ${Math.floor(durationMin / 60)}시간 ${durationMin % 60}분`
  return `약 ${durationMin}분`
}

function getCategoryPlaceholder(category = '') {
  const normalized = String(category).toLowerCase()

  if (normalized.includes('자연') || normalized.includes('공원') || normalized.includes('산') || normalized.includes('강')) {
    return CATEGORY_PLACEHOLDERS.nature
  }

  if (normalized.includes('문화') || normalized.includes('체험') || normalized.includes('예술') || normalized.includes('마을')) {
    return CATEGORY_PLACEHOLDERS.culture
  }

  return CATEGORY_PLACEHOLDERS.history
}
