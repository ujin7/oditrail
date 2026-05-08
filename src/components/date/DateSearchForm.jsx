export default function DateSearchForm({
  selectedDate,
  minDate,
  maxDate,
  loading,
  progress,
  total,
  onDateChange,
  onSearch,
}) {
  return (
    <>
      <label className="text-sm font-semibold text-gray-700 mb-2 block">여행 날짜</label>
      <input
        type="date"
        value={selectedDate}
        min={minDate}
        max={maxDate}
        onChange={event => onDateChange(event.target.value)}
        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-emerald-400 mb-5"
      />

      <button
        onClick={onSearch}
        disabled={!selectedDate || loading}
        className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base disabled:opacity-40 mb-5"
      >
        {loading ? `오디오 코스 찾는 중... (${progress}/${total})` : '오디오 중심 코스 추천'}
      </button>
    </>
  )
}
