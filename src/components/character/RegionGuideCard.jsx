import { useState } from 'react'

export default function RegionGuideCard({
  region,
  character,
  onSelect,
  onPrefetch,
}) {
  const [imageFailed, setImageFailed] = useState(false)
  const imageUrl = character.assets?.hero || character.assets?.icon

  return (
    <article className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition active:bg-emerald-50">
      <button
        onMouseEnter={onPrefetch}
        onTouchStart={onPrefetch}
        onClick={onSelect}
        className="w-full text-left"
      >
        <div
          className="flex items-start gap-4 px-5 py-5"
          style={{
            background: `linear-gradient(135deg, ${character.colors.background || '#ffffff'} 0%, #ffffff 72%)`,
          }}
        >
          <div
            className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-3xl border text-xl font-black"
            style={{
              borderColor: `${character.colors.primary}66`,
              backgroundColor: `${character.colors.primary}24`,
              color: character.colors.accent || character.colors.text,
            }}
          >
            {imageUrl && !imageFailed ? (
              <img src={imageUrl} alt="" className="h-full w-full object-cover" onError={() => setImageFailed(true)} />
            ) : (
              character.name.slice(0, 1)
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold" style={{ color: character.colors.accent || character.colors.primary }}>
              {character.name}이 안내해드려요
            </p>
            <h2 className="mt-1 text-2xl font-black text-gray-900">
              {region.name}
            </h2>
            <p className="mt-1 text-sm font-semibold text-gray-600">
              {character.title} · {character.regionKeyword} 여행
            </p>
            <p className="mt-1 text-sm leading-relaxed text-gray-500">{character.concept}</p>
            <p className="mt-3 rounded-2xl bg-white/75 px-3 py-2 text-xs font-semibold leading-relaxed text-gray-600">
              "{character.phrases.greeting}"
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3">
          <span className="text-sm font-bold text-gray-700">{region.name}으로 떠나기</span>
          <span className="text-xl text-gray-300">›</span>
        </div>
      </button>
    </article>
  )
}
