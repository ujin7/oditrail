export default function ExperienceStorySection({
  character,
  displayTitle,
  story,
  speaking,
  isOpen,
  onSpeak,
  onStop,
  onToggleOpen,
}) {
  if (!story) return null

  const guideName = character?.name || 'OdiTrail'
  return (
    <section className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 shadow-sm">
      <p className="mb-1 text-xs font-bold text-emerald-600">1. {guideName}이 먼저 들려주는 이야기</p>
      <p className="text-sm font-bold text-emerald-900">
        {displayTitle ? `${displayTitle} 디바이스 음성 해설` : '디바이스 음성 해설'}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={onSpeak}
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white"
        >
          음성으로 듣기
        </button>
        <button
          onClick={onStop}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-500"
        >
          정지
        </button>
      </div>
      {speaking && <p className="mt-2 text-xs font-bold text-emerald-600">{guideName}이 이야기를 읽고 있어요.</p>}

      <button
        onClick={onToggleOpen}
        className="mt-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-700"
      >
        {isOpen ? '대본 접기' : '대본 보기'}
      </button>

      {isOpen && (
        <div className="mt-3 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">
            {guideName.slice(0, 1)}
          </div>
          <div className="rounded-2xl rounded-tl-sm border border-emerald-100 bg-white px-4 py-3">
            <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">{story}</p>
          </div>
        </div>
      )}
    </section>
  )
}
