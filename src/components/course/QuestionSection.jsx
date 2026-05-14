export default function QuestionSection({
  character,
  question,
  answer,
  answerSaved,
  onAnswerChange,
  onSaveAnswer,
}) {
  if (!question) return null

  const guideName = character?.name || 'OdiTrail'

  return (
    <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
      <p className="text-xs text-emerald-600 font-bold mb-1">4. {guideName}의 질문</p>
      <p className="text-sm font-bold text-gray-800">
        {character?.phrases?.question || '이 장소에서 가장 기억에 남는 순간은 무엇이었나요?'}
      </p>
      <p className="text-pretty-ko text-sm text-gray-600 mt-2 leading-relaxed">{question}</p>
      <textarea
        value={answer}
        onChange={event => onAnswerChange(event.target.value)}
        placeholder={`${guideName}에게 남기고 싶은 순간을 적어보세요.`}
        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-emerald-400 mt-3 min-h-28 resize-none"
      />
      <button
        onClick={onSaveAnswer}
        className="bg-gray-900 text-white px-4 py-2.5 rounded-xl text-sm font-bold mt-3"
      >
        기록 남기기
      </button>
      {answerSaved && <p className="text-xs text-emerald-600 mt-2">{guideName}이 기억해둘게요.</p>}
    </section>
  )
}
