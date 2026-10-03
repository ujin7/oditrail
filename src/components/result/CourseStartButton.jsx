export default function CourseStartButton({ show, onClick }) {
  if (!show) return null

  return (
    <div className="mt-5">
      <button
        onClick={onClick}
        className="flex h-16 w-full items-center justify-center rounded-2xl bg-[#075f5b] px-4 py-4 text-base font-black text-white shadow-lg shadow-[#075f5b]/15 transition-colors hover:bg-[#044744] lg:h-[68px] lg:text-lg"
      >
        이 코스로 여행 시작하기 →
      </button>
    </div>
  )
}
