import CharacterAvatar from './CharacterAvatar'
import { getCharacterColors } from './characterUtils'

const CHARACTER_MOOD_PREVIEW = [
  { mood: 'default', label: '기본' },
  { mood: 'curious', label: '탐색' },
  { mood: 'guide', label: '안내' },
  { mood: 'happy', label: '신남' },
  { mood: 'surprised', label: '발견' },
  { mood: 'walk', label: '이동' },
]

export default function RegionGuideCard({
  region,
  character,
  onSelect,
  onPrefetch,
}) {
  const colors = getCharacterColors(character)

  return (
    <article className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition active:bg-emerald-50">
      <button
        onMouseEnter={onPrefetch}
        onTouchStart={onPrefetch}
        onClick={onSelect}
        className="w-full text-left"
      >
        <div
          className="flex items-center gap-4 px-5 py-5"
          style={{
            background: `linear-gradient(135deg, ${colors.background || '#ffffff'} 0%, #ffffff 72%)`,
          }}
        >
          <CharacterAvatar
            character={character}
            size="xl"
            imagePreference="hero"
            className="h-28 w-28 rounded-[2rem] bg-white/70 sm:h-32 sm:w-32"
            borderClassName="border-2"
          />

          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold" style={{ color: colors.accent || colors.primary }}>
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
            <div className="mt-4 flex flex-wrap gap-2">
              {CHARACTER_MOOD_PREVIEW.map(item => (
                <div key={item.mood} className="flex items-center gap-1.5 rounded-full bg-white/80 px-2 py-1">
                  <CharacterAvatar
                    character={character}
                    mood={item.mood}
                    size="sm"
                    className="h-8 w-8 rounded-xl shadow-none"
                    borderClassName="border"
                  />
                  <span className="text-[11px] font-semibold text-gray-500">{item.label}</span>
                </div>
              ))}
            </div>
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
