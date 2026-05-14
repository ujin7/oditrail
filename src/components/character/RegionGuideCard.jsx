import CharacterAvatar from './CharacterAvatar'
import { getCharacterColors } from './characterUtils'

export default function RegionGuideCard({
  region,
  character,
  onSelect,
  onPrefetch,
}) {
  const colors = getCharacterColors(character)
  const experience = getRegionExperienceCopy(character, region)

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition active:scale-[0.99] sm:rounded-3xl">
      <button
        onMouseEnter={onPrefetch}
        onTouchStart={onPrefetch}
        onClick={onSelect}
        className="w-full text-left"
      >
        <div
          className="relative flex min-h-0 gap-4 overflow-hidden px-4 py-4 sm:min-h-64 sm:flex-row sm:items-center sm:gap-5 sm:px-6 sm:py-5 lg:px-8"
          style={{
            background: `linear-gradient(135deg, ${colors.background || '#ffffff'} 0%, #ffffff 58%, ${withSoftColor(colors.primary)} 100%)`,
          }}
        >
          <div
            className="pointer-events-none absolute -right-12 -top-20 h-40 w-40 rounded-full opacity-20 sm:-right-10 sm:-top-16 sm:h-48 sm:w-48 sm:opacity-30"
            style={{ backgroundColor: colors.primary }}
          />

          <CharacterAvatar
            character={character}
            mood="guide"
            size="xl"
            imagePreference="hero"
            className="relative z-10 h-20 w-20 shrink-0 rounded-2xl bg-white/70 sm:order-2 sm:ml-auto sm:h-44 sm:w-44 sm:rounded-[2rem] lg:h-48 lg:w-48"
            borderClassName="border-2"
          />

          <div className="relative z-10 min-w-0 flex-1 lg:max-w-3xl">
            <p
              className="inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold sm:px-3 sm:text-xs"
              style={{
                backgroundColor: '#ffffffb8',
                color: colors.accent || colors.primary,
              }}
            >
              {character.name}와 함께하는 {character.regionKeyword} 여행
            </p>
            <h2
              className="text-balance-ko mt-2 max-w-2xl text-xl font-black leading-snug sm:mt-3 sm:text-4xl sm:leading-tight lg:text-[2.6rem]"
              style={{ color: colors.text || '#111827' }}
            >
              {experience.headline}
            </h2>
            <p className="text-pretty-ko mt-2 max-w-2xl text-xs font-semibold leading-relaxed text-gray-600 sm:mt-3 sm:text-base">
              {experience.description}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
              {experience.tags.map(tag => (
                <span
                  key={tag}
                  className="rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-bold text-gray-600 shadow-sm sm:px-3 sm:text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 sm:px-5 sm:py-4">
          <span className="text-pretty-ko text-sm font-black" style={{ color: colors.accent || colors.primary }}>
            {experience.cta}
          </span>
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-black text-white sm:h-9 sm:w-9 sm:text-xl"
            style={{ backgroundColor: colors.primary }}
          >
            ›
          </span>
        </div>
      </button>
    </article>
  )
}

function getRegionExperienceCopy(character, region) {
  const regionName = region?.name || character.regionName || character.regionKeyword

  if (character.id === 'gyeongju-raon') {
    return {
      headline: '천년의 시간을 걸어볼까요?',
      description: '경주의 역사와 이야기를 라온이 차분히 들려드릴게요.',
      tags: ['차분한 역사 여행', '야경 산책', '문화유산 산책'],
      cta: `라온과 ${character.regionKeyword} 걷기`,
    }
  }

  if (character.id === 'andong-hahoe') {
    return {
      headline: '이야기가 살아있는 안동으로 떠나요',
      description: '전통과 사람의 이야기를 하회가 따뜻하게 들려드릴게요.',
      tags: ['전통문화 여행', '골목 이야기', '맛있는 안동'],
      cta: '하회와 이야기 여행',
    }
  }

  if (character.id === 'gumi-dori') {
    return {
      headline: '자연과 숨은 매력을 발견해요',
      description: '구미의 새로운 모습을 도리와 함께 천천히 찾아볼까요?',
      tags: ['자연 힐링', '숨은 명소', '로컬 여행'],
      cta: '도리와 숨은 구미 발견',
    }
  }

  return {
    headline: `${regionName}의 이야기를 들어볼까요?`,
    description: `${character.name}이 오늘 걷기 좋은 길을 안내해드릴게요.`,
    tags: ['오디오 여행', '지역 이야기', '천천히 걷기'],
    cta: `${character.name}와 ${character.regionKeyword} 걷기`,
  }
}

function withSoftColor(hex) {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return '#f9fafb'
  return `${hex}33`
}
