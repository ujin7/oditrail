import { useEffect, useState } from 'react'
import { getCategoryKey, normalizeSpotView } from './spotView'

const CATEGORY_PLACEHOLDERS = {
  history: {
    label: '역사',
    className: 'from-[#f7dfb9] via-[#fff7e9] to-[#f6caa7] text-[#6f3f24]',
    loadImage: () => import('../../assets/spot-categories/history.webp'),
  },
  nature: {
    label: '자연',
    className: 'from-[#dceee3] via-[#f6fbf7] to-[#cfe7d5] text-[#075f5b]',
    loadImage: () => import('../../assets/spot-categories/nature.webp'),
  },
  culture: {
    label: '문화',
    className: 'from-[#ffe0dc] via-[#fff6ef] to-[#dfeee8] text-[#7a3f36]',
    loadImage: () => import('../../assets/spot-categories/culture.webp'),
  },
}

const categoryImageCache = new Map()

export default function SpotSelectItem({
  spot,
  onPreview,
  onToggle,
  selected = false,
  imageUrl,
  regionName,
}) {
  const view = normalizeSpotView(spot, imageUrl, regionName)
  const placeholder = getCategoryPlaceholder(view.category)

  function handleToggle() {
    onToggle?.(view.id)
  }

  function handlePreview(event) {
    event.stopPropagation()
    onPreview?.(spot)
  }

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border bg-white text-left shadow-[0_10px_22px_rgba(48,43,41,0.06)] transition-all sm:min-h-[220px] sm:shadow-[0_12px_28px_rgba(48,43,41,0.06)] ${
        selected
          ? 'border-[#075f5b] ring-2 ring-[#075f5b]/15'
          : 'border-[#F4E8D9] hover:-translate-y-0.5 hover:border-[#cfe3d9] hover:shadow-[0_16px_34px_rgba(48,43,41,0.09)]'
      }`}
    >
      {selected && (
        <span className="absolute right-2 top-2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-[#075f5b] text-xs font-black text-white shadow-md sm:h-7 sm:w-7 sm:text-sm">
          ✓
        </span>
      )}

      <div className="flex w-full text-left">
        <div className="relative aspect-square w-[36%] min-w-[118px] shrink-0 overflow-hidden bg-[#eef6f1] sm:min-h-full sm:w-[40%] lg:w-[38%]">
          {view.imageUrl ? (
            <img
              src={view.imageUrl}
              alt={view.name}
              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
              loading="lazy"
            />
          ) : (
            <CategoryPlaceholder placeholder={placeholder} />
          )}
          <span className={`absolute bottom-2 left-2 rounded-full px-2.5 py-0.5 text-[10px] font-black shadow-sm sm:px-3 sm:py-1 sm:text-xs ${getBadgeClass(view.categoryKey)}`}>
            {view.categoryLabel}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col px-3 py-3 sm:px-4 sm:py-4 lg:px-5">
          <div className="min-w-0 flex-1">
            <p className="line-clamp-1 text-base font-black leading-snug text-[#302B29] sm:line-clamp-2 sm:text-lg">{view.name}</p>
            <p className="mt-1.5 line-clamp-2 text-xs font-semibold leading-relaxed text-[#6f6259] sm:mt-2 sm:min-h-[3.25rem] sm:text-sm">
              {view.summary}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:mt-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#eef6f1] px-2 py-0.5 text-[10px] font-black text-[#075f5b] sm:px-2.5 sm:py-1 sm:text-[11px]">
                <HeadphoneIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                {view.hasAudio ? '오디오' : '준비 중'}
              </span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:mt-5 sm:gap-2">
            <button
              type="button"
              onClick={handlePreview}
              className="whitespace-nowrap rounded-xl border border-[#075f5b] bg-white px-2 py-2 text-[11px] font-black text-[#075f5b] transition-colors hover:bg-[#eef6f1] sm:px-3 sm:py-2.5 sm:text-xs"
            >
              미리보기
            </button>
            <button
              type="button"
              onClick={handleToggle}
              className={`whitespace-nowrap rounded-xl px-2 py-2 text-[11px] font-black text-white transition-colors sm:px-3 sm:py-2.5 sm:text-xs ${
                selected ? 'bg-[#075f5b]' : 'bg-[#075f5b] hover:bg-[#044744]'
              }`}
            >
              {selected ? '✓ 선택됨' : '+ 선택'}
            </button>
          </div>
        </div>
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
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
          decoding="async"
          fetchPriority="low"
          loading="lazy"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
    </div>
  )
}

function getBadgeClass(categoryKey) {
  if (categoryKey === 'nature') return 'bg-[#e7f3ed] text-[#075f5b]'
  if (categoryKey === 'culture') return 'bg-[#ffe7e3] text-[#7a3f36]'
  return 'bg-[#fff1d8] text-[#7a4b20]'
}

function getCategoryPlaceholder(category = '') {
  return CATEGORY_PLACEHOLDERS[getCategoryKey(category)]
}

function HeadphoneIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <path d="M4 14.5A2.5 2.5 0 0 1 6.5 12H8v7H6.5A2.5 2.5 0 0 1 4 16.5z" />
      <path d="M20 14.5A2.5 2.5 0 0 0 17.5 12H16v7h1.5a2.5 2.5 0 0 0 2.5-2.5z" />
    </svg>
  )
}
