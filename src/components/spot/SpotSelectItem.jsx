const CATEGORY_PLACEHOLDERS = {
  history: {
    label: '역사',
    className: 'from-amber-100 via-yellow-50 to-orange-100 text-amber-800',
    icon: '古',
  },
  nature: {
    label: '자연',
    className: 'from-emerald-100 via-green-50 to-lime-100 text-emerald-800',
    icon: '숲',
  },
  culture: {
    label: '문화',
    className: 'from-indigo-100 via-violet-50 to-sky-100 text-indigo-800',
    icon: '文',
  },
}

export default function SpotSelectItem({
  spot,
  onSelect,
  selected = false,
  onToggle,
  imageUrl,
}) {
  const view = normalizeSpotView(spot, imageUrl)
  const placeholder = getCategoryPlaceholder(view.category)

  function handleClick() {
    onToggle?.(view.id)
    onSelect?.(spot)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={selected}
      className={`group relative overflow-hidden rounded-2xl border bg-white text-left shadow-sm transition-all ${
        selected
          ? 'border-[#1a6b4a] shadow-emerald-100 ring-2 ring-[#1a6b4a]/10'
          : 'border-gray-100 hover:border-emerald-100 hover:shadow-md'
      }`}
    >
      {selected && (
        <span className="absolute right-3 top-3 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-[#1a6b4a] text-sm font-black text-white shadow-sm">
          ✓
        </span>
      )}

      <div className="flex flex-col sm:flex-row">
        <div className="relative aspect-video w-full overflow-hidden bg-gray-100 sm:w-40 sm:shrink-0">
          {view.imageUrl ? (
            <img
              src={view.imageUrl}
              alt={view.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${placeholder.className}`}>
              <div className="text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/70 text-lg font-black shadow-sm">
                  {placeholder.icon}
                </span>
                <p className="mt-2 text-xs font-black">{placeholder.label} 여행</p>
              </div>
            </div>
          )}

          {view.isUnesco && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-black text-amber-950 shadow-sm">
              ★ 유네스코
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 px-4 py-4">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="line-clamp-2 text-base font-black leading-snug text-gray-900">{view.name}</p>
                <p className="mt-1 text-xs font-semibold text-gray-400">{view.categoryLabel}</p>
              </div>
              <span className="hidden text-2xl leading-none text-gray-200 sm:block">›</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black ${
                view.hasAudio ? 'bg-[#1a6b4a] text-white' : 'bg-gray-100 text-gray-400'
              }`}>
                <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
                {view.hasAudio ? '오디오 해설 있음' : '오디오 준비 중'}
              </span>
              <span className="inline-flex items-center rounded-full bg-gray-50 px-3 py-1 text-xs font-bold text-gray-500">
                {formatDuration(view.durationMin)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-gray-100 pt-3">
            <span className="text-xs font-semibold text-gray-400">
              {selected ? '코스 후보에 선택됨' : '눌러서 코스 후보에 담기'}
            </span>
            <span className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-black ${
              selected ? 'border-[#1a6b4a] bg-[#1a6b4a] text-white' : 'border-gray-200 text-gray-300'
            }`}>
              {selected ? '✓' : '+'}
            </span>
          </div>
        </div>
      </div>
    </button>
  )
}

function normalizeSpotView(spot = {}, imageUrl) {
  const name = spot.name || spot.tAtsNm || spot.title || '이름 없는 관광지'
  const category = spot.category || spot.rlteCtgryLclsNm || spot.rlteCtgryMclsNm || ''

  return {
    id: String(spot.id || spot.tAtsCd || spot.tAtsNm || name),
    name: cleanSpotName(name),
    category,
    categoryLabel: category || '지역 관광지',
    hasAudio: Boolean(spot.hasAudio || spot.audioSpot),
    isUnesco: Boolean(spot.isUnesco || spot.unesco || name.includes('유네스코') || name.includes('세계유산')),
    durationMin: normalizeDuration(spot.durationMin),
    imageUrl: imageUrl || spot.imageUrl || spot.firstimage || spot.firstImage || spot.thumbnailUrl || '',
  }
}

function cleanSpotName(name) {
  return String(name).replace(/\s*\[(유네스코|UNESCO|세계유산)[^\]]*\]\s*/gi, '').trim()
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
