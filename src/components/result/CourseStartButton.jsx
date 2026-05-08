export default function CourseStartButton({ show, onClick }) {
  if (!show) return null

  return (
    <div className="mb-5">
      <button
        onClick={onClick}
        className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base shadow-sm"
      >
        이 코스로 여행 시작하기
      </button>
    </div>
  )
}
