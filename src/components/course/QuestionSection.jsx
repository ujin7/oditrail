export default function QuestionSection({
  character,
  question,
  answer,
  answerSaved,
  sectionNumber = 4,
  onAnswerChange,
  onSaveAnswer,
}) {
  if (!question) return null

  const guideName = character?.name || 'OdiTrail'
  const avatarUrl = character?.assets?.moods?.curious || character?.assets?.icon

  return (
    <section className="mb-5 border-b border-[#d8d0c8] pb-5 lg:mb-4 lg:overflow-hidden lg:rounded-[1.25rem] lg:border lg:border-[#cfe3d9] lg:bg-gradient-to-br lg:from-[#eef6f1] lg:to-white lg:px-5 lg:py-4 lg:shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-base font-black leading-snug text-[#075f5b] lg:text-xs">{sectionNumber}. {guideName}의 질문</p>
          <p className="mt-2 text-pretty-ko text-sm font-black leading-relaxed text-[#302B29]">{question}</p>
        </div>
        {avatarUrl && (
          <img
            src={avatarUrl}
            alt=""
            className="hidden h-16 w-16 shrink-0 rounded-2xl bg-white object-cover shadow-sm sm:block"
            aria-hidden="true"
          />
        )}
      </div>
      <textarea
        value={answer}
        onChange={event => onAnswerChange(event.target.value)}
        placeholder={`${guideName}에게 남기고 싶은 순간을 적어보세요.`}
        className="mt-4 min-h-24 w-full resize-none rounded-2xl border border-[#F4E8D9] bg-white px-4 py-3 text-sm font-semibold text-[#302B29] shadow-sm outline-none transition-colors placeholder:text-[#b8aaa1] focus:border-[#075f5b] lg:min-h-28"
      />
      <button
        onClick={onSaveAnswer}
        className="mt-3 flex min-h-12 w-full items-center justify-center rounded-2xl bg-[#075f5b] px-4 py-3 text-sm font-black text-white shadow-lg shadow-[#075f5b]/15 transition-colors hover:bg-[#044744] sm:w-auto"
      >
        기록 남기기
      </button>
      {answerSaved && <p className="mt-2 text-xs font-bold text-[#075f5b]">{guideName}이 기억해둘게요.</p>}
    </section>
  )
}
