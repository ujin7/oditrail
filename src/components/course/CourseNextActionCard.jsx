export default function CourseNextActionCard({ isLast, onComplete }) {
  return (
    <section className="mb-4 rounded-2xl border border-[#F4E8D9] bg-white/88 px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      <p className="text-xs font-bold text-[#8a817a]">다음 행동</p>
      <p className="mt-1 text-sm font-semibold leading-relaxed text-[#3f342c]">
        {isLast
          ? '마지막 장소까지 둘러봤다면 여행을 완료하고 오늘의 기록을 남겨보세요.'
          : '현재 장소를 충분히 둘러봤다면 다음 장소로 이동해보세요.'}
      </p>
      <button
        onClick={onComplete}
        className="mt-4 flex h-16 w-full items-center justify-center rounded-2xl bg-[#075f5b] px-4 py-4 text-base font-black text-white shadow-lg shadow-[#075f5b]/15 transition-colors hover:bg-[#044744]"
      >
        {isLast ? '여행 완료하기' : '다음 장소로 이동'}
      </button>
    </section>
  )
}
