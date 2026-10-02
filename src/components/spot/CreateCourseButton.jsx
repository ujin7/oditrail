import { formatDateYmd } from '../../utils/congestion'

export default function CreateCourseButton({ selectedDate, centerSpot, onConfirm }) {
  if (!selectedDate || !centerSpot) return null

  return (
    <button
      onClick={onConfirm}
      className="flex h-16 w-full items-center justify-center rounded-2xl bg-[#075f5b] px-4 py-4 text-base font-black text-white shadow-lg shadow-[#075f5b]/15 transition-colors hover:bg-[#044744]"
    >
      {formatDateYmd(selectedDate.baseYmd)} 오디오 중심 코스 생성
    </button>
  )
}
