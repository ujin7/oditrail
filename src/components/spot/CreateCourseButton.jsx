import { formatDateYmd } from '../../utils/congestion'

export default function CreateCourseButton({ selectedDate, centerSpot, onConfirm }) {
  if (!selectedDate || !centerSpot) return null

  return (
    <button
      onClick={onConfirm}
      className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base"
    >
      {formatDateYmd(selectedDate.baseYmd)} 오디오 중심 코스 생성
    </button>
  )
}
