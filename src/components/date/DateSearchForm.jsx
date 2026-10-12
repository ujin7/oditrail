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
    <section className="ot-panel mb-5 px-5 py-5">
      <label className="mb-2 block text-sm font-black text-[#075f5b]">여행 날짜</label>
      <input
        type="date"
        value={selectedDate}
        min={minDate}
        max={maxDate}
        onChange={event => onDateChange(event.target.value)}
        className="ot-input mb-5 px-4 py-3"
      />

      <button
        onClick={onSearch}
        disabled={!selectedDate || loading}
        className="ot-btn ot-btn-primary h-16 w-full px-4 py-4 text-base"
      >
        {loading ? `추천 관광지 찾는 중... (${progress}/${total})` : '덜 붐비는 코스 추천받기'}
      </button>
    </section>
  )
}
