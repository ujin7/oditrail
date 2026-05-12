import { REGION_CHARACTERS } from '../../data/regionCharacters'
import CharacterAvatar from './CharacterAvatar'

const TEAM_MOODS = ['guide', 'happy', 'walk']

export default function GuideTeamIntro() {
  return (
    <section className="rounded-3xl border border-emerald-100 bg-white px-5 py-5 shadow-sm">
      <div className="flex -space-x-2">
        {REGION_CHARACTERS.map((character, index) => (
          <CharacterAvatar
            key={character.id}
            character={character}
            mood={TEAM_MOODS[index % TEAM_MOODS.length]}
            size="md"
            borderClassName="border-2 border-white"
          />
        ))}
      </div>

      <p className="mt-4 text-xs font-bold text-emerald-600">OdiTrail 지역 가이드</p>
      <h2 className="mt-1 text-xl font-bold leading-snug text-gray-900">
        오늘은 어떤 가이드와 떠나볼까요?
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-gray-500">
        지역마다 다른 가이드가 코스를 준비하고, 장소마다 숨은 이야기와 작은 미션을 함께 안내해줘요.
      </p>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {REGION_CHARACTERS.map(character => (
          <div key={character.id} className="rounded-2xl bg-gray-50 px-3 py-3">
            <p className="text-sm font-bold text-gray-800">{character.name}</p>
            <p className="mt-0.5 text-[11px] font-semibold text-gray-400">{character.regionKeyword} 가이드</p>
          </div>
        ))}
      </div>
    </section>
  )
}
