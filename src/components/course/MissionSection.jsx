export default function MissionSection({ character, mission, steps = [], progress = {}, sectionNumber = 3, onToggleStep }) {
  if (!mission) return null

  const guideName = character?.name || 'OdiTrail'
  const completedCount = steps.filter((_, index) => progress[index]).length

  return (
    <section className="mb-4 rounded-2xl border border-[#F4E8D9] bg-white/90 px-4 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)] sm:px-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-black text-[#075f5b]">{sectionNumber}. {guideName}의 작은 미션</p>
          <h2 className="mt-1 text-sm font-black leading-snug text-[#302B29]">
            {character?.phrases?.mission || '주변을 둘러보며 작은 단서를 찾아볼까요?'}
          </h2>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="ot-badge bg-[#eef6f1] text-[#075f5b]">진행중</span>
          {steps.length > 0 && (
            <span className="text-[11px] font-black text-[#8a817a]">{completedCount}/{steps.length}</span>
          )}
        </div>
      </div>

      {steps.length > 0 ? (
        <div className="divide-y divide-[#F4E8D9] overflow-hidden rounded-2xl border border-[#F4E8D9] bg-[#FFFAF5]/70">
          {steps.map((step, index) => {
            const completed = Boolean(progress[index])

            return (
              <button
                key={`${step}-${index}`}
                onClick={() => onToggleStep(index)}
                className="flex w-full items-start gap-3 px-3 py-3 text-left transition hover:bg-white/80"
              >
                <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-black ${
                  completed
                    ? 'border-[#075f5b] bg-[#075f5b] text-white'
                    : 'border-[#cfe3d9] bg-white text-transparent'
                }`}>
                  ✓
                </span>
                <span className={`text-pretty-ko min-w-0 text-sm font-semibold leading-relaxed ${
                  completed ? 'text-[#8a817a] line-through decoration-[#b8aaa1]' : 'text-[#3f342c]'
                }`}>
                  {step}
                </span>
              </button>
            )
          })}
        </div>
      ) : (
        <p className="text-pretty-ko rounded-2xl border border-[#F4E8D9] bg-[#FFFAF5]/70 px-4 py-3 text-sm font-semibold leading-relaxed text-[#3f342c]">
          {mission}
        </p>
      )}

      <p className="mt-3 text-xs font-semibold leading-relaxed text-[#8a817a]">
        느리게 걸으며 발견한 장면을 마음속에 담아두세요.
      </p>
    </section>
  )
}
