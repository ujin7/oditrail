export default function ExperienceStorySection({
  character,
  displayTitle,
  story,
  speaking,
  isOpen,
  sectionNumber = 1,
  onSpeak,
  onStop,
  onToggleOpen,
}) {
  if (!story) return null

  const guideName = character?.name || 'OdiTrail'
  return (
    <section className="mb-4 rounded-2xl border border-[#cfe3d9] bg-[#eef6f1] px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.05)]">
      <p className="mb-1 text-xs font-black text-[#075f5b]">{sectionNumber}. {guideName}이 먼저 들려주는 이야기</p>
      <p className="text-sm font-black text-[#075f5b]">
        {displayTitle ? `${displayTitle} 디바이스 음성 해설` : '디바이스 음성 해설'}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={onSpeak}
          className="rounded-xl bg-[#075f5b] px-4 py-2.5 text-sm font-black text-white transition-colors hover:bg-[#044744]"
        >
          음성으로 듣기
        </button>
        <button
          onClick={onStop}
          className="rounded-xl border border-[#F4E8D9] bg-white px-4 py-2.5 text-sm font-black text-[#6f6259] transition-colors hover:bg-[#FFFAF5]"
        >
          정지
        </button>
      </div>
      {speaking && <p className="mt-2 text-xs font-bold text-[#075f5b]">{guideName}이 이야기를 읽고 있어요.</p>}

      <button
        onClick={onToggleOpen}
        className="mt-4 rounded-full bg-white px-3 py-1.5 text-xs font-black text-[#075f5b]"
      >
        {isOpen ? '대본 접기' : '대본 보기'}
      </button>

      {isOpen && (
        <div className="mt-3 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#075f5b] font-black text-white">
            {guideName.slice(0, 1)}
          </div>
          <div className="rounded-2xl rounded-tl-sm border border-[#cfe3d9] bg-white px-4 py-3">
            <p className="whitespace-pre-line text-sm font-semibold leading-relaxed text-[#3f342c]">{story}</p>
          </div>
        </div>
      )}
    </section>
  )
}
