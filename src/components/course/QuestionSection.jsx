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

  return (
    <section className="mb-4 rounded-2xl border border-[#F4E8D9] bg-white/88 px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      <p className="mb-1 text-xs font-black text-[#075f5b]">{sectionNumber}. {guideName}의 질문</p>
      <p className="text-pretty-ko text-sm font-semibold leading-relaxed text-[#3f342c]">{question}</p>
      <textarea
        value={answer}
        onChange={event => onAnswerChange(event.target.value)}
        placeholder={`${guideName}에게 남기고 싶은 순간을 적어보세요.`}
        className="mt-3 min-h-28 w-full resize-none rounded-xl border border-[#F4E8D9] bg-white px-4 py-3 text-sm font-semibold text-[#302B29] outline-none transition-colors placeholder:text-[#b8aaa1] focus:border-[#075f5b]"
      />
      <button
        onClick={onSaveAnswer}
        className="mt-3 rounded-xl bg-[#075f5b] px-4 py-2.5 text-sm font-black text-white transition-colors hover:bg-[#044744]"
      >
        기록 남기기
      </button>
      {answerSaved && <p className="mt-2 text-xs font-bold text-[#075f5b]">{guideName}이 기억해둘게요.</p>}
    </section>
  )
}
