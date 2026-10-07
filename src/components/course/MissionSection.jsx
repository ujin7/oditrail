export default function MissionSection({ character, mission, steps = [], progress = {}, sectionNumber = 3, onToggleStep }) {
  if (!mission) return null

  const completedCount = steps.filter((_, index) => progress[index]).length
  const guideName = character?.name || 'OdiTrail'

  return (
    <section className="mb-5 border-b border-[#d8d0c8] pb-5 lg:mb-4 lg:rounded-[1.25rem] lg:border lg:border-[#F4E8D9] lg:bg-white/90 lg:px-5 lg:py-4 lg:shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-base font-black leading-snug text-[#075f5b] lg:text-xs">{sectionNumber}. {guideName}의 작은 미션</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {steps.length > 0 && (
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-black text-[#6f6259] shadow-sm">{completedCount}/{steps.length}</span>
          )}
        </div>
      </div>

      {steps.length > 0 ? (
        <div className="grid gap-2 lg:grid-cols-2">
          {steps.map((step, index) => {
            const completed = Boolean(progress[index])

            return (
              <button
                key={`${step}-${index}`}
                onClick={() => onToggleStep(index)}
                className={`flex min-h-14 w-full items-start gap-3 rounded-2xl border px-3 py-3 text-left transition ${
                  completed
                    ? 'border-[#cfe3d9] bg-[#eef6f1]/70'
                    : 'border-[#F4E8D9] bg-[#FFFAF5]/74 hover:border-[#cfe3d9] hover:bg-white'
                }`}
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
    </section>
  )
}
