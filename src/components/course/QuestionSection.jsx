export default function QuestionSection({
  question,
  answer,
  answerSaved,
  onAnswerChange,
  onSaveAnswer,
}) {
  if (!question) return null

  return (
    <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
      <p className="text-xs text-emerald-600 font-bold mb-1">4. 기록하기</p>
      <p className="text-sm font-bold text-gray-800">질문</p>
      <p className="text-sm text-gray-600 mt-2 leading-relaxed">{question}</p>
      <textarea
        value={answer}
        onChange={event => onAnswerChange(event.target.value)}
        placeholder="나만의 답변을 남겨보세요."
        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-emerald-400 mt-3 min-h-28 resize-none"
      />
      <button
        onClick={onSaveAnswer}
        className="bg-gray-900 text-white px-4 py-2.5 rounded-xl text-sm font-bold mt-3"
      >
        작성 완료
      </button>
      {answerSaved && <p className="text-xs text-emerald-600 mt-2">답변을 저장했습니다.</p>}
    </section>
  )
}
