export default function MissionSection({ character, mission, steps = [], progress = {}, sectionNumber = 3, onToggleStep }) {
  if (!mission) return null

  const guideName = character?.name || 'OdiTrail'

  return (
    <section className="mb-4 rounded-2xl border border-[#F4E8D9] bg-white/88 px-6 py-5 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="mb-1 text-xs font-black text-[#075f5b]">{sectionNumber}. {guideName}의 작은 미션</p>
          <p className="text-sm font-black text-[#302B29]">
            {character?.phrases?.mission || '주변을 둘러보며 작은 단서를 찾아볼까요?'}
          </p>
        </div>
        <div className="flex gap-2">
          <span className="rounded-full bg-[#eef6f1] px-2 py-1 text-xs font-black text-[#075f5b]">
            진행중
          </span>
          <span className="rounded-full bg-[#f3f0ec] px-2 py-1 text-xs font-bold text-[#6f6259]">
            체험 추천
          </span>
        </div>
      </div>

      {steps.length > 0 ? (
        <div className="flex flex-col gap-3">
          {steps.map((step, index) => (
            <button
              key={`${step}-${index}`}
              onClick={() => onToggleStep(index)}
              className={`flex gap-4 items-start text-left border rounded-xl px-4 py-4 transition ${
                progress[index]
                  ? 'border-[#cfe3d9] bg-[#eef6f1]/80 opacity-75'
                  : 'border-[#F4E8D9] bg-[#FFFAF5]/80'
              }`}
            >
              <span className={`w-7 h-7 rounded-lg border flex items-center justify-center text-xs shrink-0 mt-0.5 ${
                progress[index]
                  ? 'border-[#075f5b] bg-[#075f5b] text-white'
                  : 'border-[#cfe3d9] bg-white text-transparent'
              }`}>
                ✓
              </span>
              <span className={`text-pretty-ko text-sm leading-relaxed ${
                progress[index] ? 'text-[#6f6259] line-through decoration-[#b8aaa1]' : 'text-[#3f342c]'
              }`}>
                {step}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-pretty-ko whitespace-pre-line text-sm font-semibold leading-relaxed text-[#3f342c]">{mission}</p>
      )}

      <p className="mt-4 text-xs font-semibold text-[#8a817a]">
        천천히 둘러보며 {guideName}에게 들려주고 싶은 장면을 찾아보세요.
      </p>
    </section>
  )
}
