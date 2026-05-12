export default function CourseNextActionCard({ isLast, onComplete }) {
  return (
    <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
      <p className="text-xs text-gray-400">다음 행동</p>
      <p className="text-sm text-gray-700 mt-1 leading-relaxed">
        {isLast
          ? '마지막 장소까지 둘러봤다면 여행을 완료하고 오늘의 기록을 남겨보세요.'
          : '현재 장소를 충분히 둘러봤다면 다음 장소로 이동해보세요.'}
      </p>
      <button
        onClick={onComplete}
        className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base mt-4"
      >
        {isLast ? '여행 완료하기' : '다음 장소로 이동'}
      </button>
    </section>
  )
}
