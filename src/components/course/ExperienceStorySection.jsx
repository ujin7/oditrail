export default function ExperienceStorySection({
  character,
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
    <section className="bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4 mb-4">
      <p className="text-xs text-emerald-600 font-bold mb-1">2. {guideName}이 들려주는 이야기</p>
      <p className="text-sm text-emerald-900 font-bold mb-3">
        {character?.name ? `${guideName}이 들려주는 체험형 해설` : 'OdiTrail 체험형 해설'}
      </p>
      <div className="flex gap-2">
        <button
          onClick={onSpeak}
          className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold"
        >
          이야기 듣기
        </button>
        <button
          onClick={onStop}
          className="bg-white border border-gray-200 text-gray-500 px-4 py-2.5 rounded-xl text-sm font-bold"
        >
          정지
        </button>
      </div>
      {speaking && <p className="text-xs text-emerald-600 mt-2">{guideName}의 이야기를 재생 중입니다.</p>}

      <button
        onClick={onToggleOpen}
        className="text-xs text-emerald-700 font-semibold mt-4"
      >
        {isOpen ? '이야기 접기' : '이야기 글로 보기'}
      </button>

      {isOpen && (
        <div className="flex gap-3 items-start mt-3">
          <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
            {guideName.slice(0, 1)}
          </div>
          <div className="bg-white border border-emerald-100 rounded-2xl rounded-tl-sm px-4 py-3">
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{story}</p>
          </div>
        </div>
      )}
    </section>
  )
}
