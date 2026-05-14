export default function MissionSection({ character, mission, steps = [], progress = {}, onToggleStep }) {
  if (!mission) return null

  const guideName = character?.name || 'OdiTrail'

  return (
    <section className="bg-white border border-gray-100 rounded-2xl px-6 py-5 shadow-sm mb-4">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-xs text-emerald-600 font-bold mb-1">3. {guideName}의 작은 미션</p>
          <p className="text-sm font-bold text-gray-800">
            {character?.phrases?.mission || '주변을 둘러보며 작은 단서를 찾아볼까요?'}
          </p>
        </div>
        <div className="flex gap-2">
          <span className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full text-xs font-bold">
            진행중
          </span>
          <span className="bg-gray-100 text-gray-500 px-2 py-1 rounded-full text-xs font-bold">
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
                  ? 'bg-emerald-50/80 border-emerald-100 opacity-75'
                  : 'bg-gray-50 border-gray-100'
              }`}
            >
              <span className={`w-7 h-7 rounded-lg border flex items-center justify-center text-xs shrink-0 mt-0.5 ${
                progress[index]
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white border-gray-300 text-transparent'
              }`}>
                ✓
              </span>
              <span className={`text-pretty-ko text-sm leading-relaxed ${
                progress[index] ? 'text-gray-500 line-through decoration-gray-300' : 'text-gray-700'
              }`}>
                {step}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-pretty-ko text-sm text-gray-600 leading-relaxed whitespace-pre-line">{mission}</p>
      )}

      <p className="text-xs text-gray-400 mt-4">
        천천히 둘러보며 {guideName}에게 들려주고 싶은 장면을 찾아보세요.
      </p>
    </section>
  )
}
