import { DEFAULT_REGION_CHARACTER } from '../../data/regionCharacters'
import CharacterAvatar from './CharacterAvatar'

export default function GuideTeamIntro() {
  const character = DEFAULT_REGION_CHARACTER

  return (
    <section className="gyeongju-card rounded-3xl border px-5 py-5">
      <div className="flex items-center gap-4">
        <CharacterAvatar
          character={character}
          mood="default"
          size="xl"
          className="h-24 w-24 shrink-0 rounded-[1.75rem] bg-[#FFFAF5] sm:h-28 sm:w-28"
          borderClassName="border-2 border-[#F4E8D9]"
        />

        <div className="min-w-0">
          <p className="text-xs font-black text-[#88644F]">경주 가이드 라온</p>
          <h2 className="text-balance-ko mt-1 text-xl font-black leading-snug text-[#302B29]">
            천년의 이야기를 따라 걷는 하루
          </h2>
          <p className="text-pretty-ko mt-2 text-sm font-semibold leading-relaxed text-[#5f5248]">
            라온이 경주 장소마다 숨은 이야기와 작은 미션을 건네고,
            걷기 좋은 순서로 하루 코스를 준비해줘요.
          </p>
        </div>
      </div>
    </section>
  )
}
