import { REGION_CHARACTERS } from '../../data/regionCharacters'
import CharacterAvatar from './CharacterAvatar'

export default function GuideTeamIntro() {
  return (
    <section className="rounded-3xl border border-emerald-100 bg-white px-5 py-5 shadow-sm">
      <div className="grid grid-cols-3 gap-3">
        {REGION_CHARACTERS.map(character => (
          <div key={character.id} className="min-w-0 text-center">
            <CharacterAvatar
              character={character}
              mood="default"
              size="xl"
              className="mx-auto h-24 w-24 rounded-[1.75rem] bg-white/70 sm:h-28 sm:w-28"
              borderClassName="border-2"
            />
            <p className="mt-2 truncate text-sm font-bold text-gray-800">{character.name}</p>
            <p className="mt-0.5 truncate text-[11px] font-semibold text-gray-400">
              {character.regionKeyword} 가이드
            </p>
          </div>
        ))}
      </div>

      <p className="mt-5 text-xs font-bold text-emerald-600">OdiTrail 지역 가이드</p>
      <h2 className="text-balance-ko mt-1 text-xl font-bold leading-snug text-gray-900">
        오늘은 어떤 가이드와 떠나볼까요?
      </h2>
      <p className="text-pretty-ko mt-2 text-sm leading-relaxed text-gray-500">
        지역마다 다른 가이드가 코스를 준비하고, 장소마다 숨은 이야기와 작은 미션을 함께 안내해줘요.
      </p>
    </section>
  )
}
