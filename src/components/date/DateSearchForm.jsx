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
    <section className="mb-5 rounded-[28px] border border-[#F4E8D9] bg-white/88 px-5 py-5 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      <label className="mb-2 block text-sm font-black text-[#075f5b]">여행 날짜</label>
      <input
        type="date"
        value={selectedDate}
        min={minDate}
        max={maxDate}
        onChange={event => onDateChange(event.target.value)}
        className="mb-5 w-full rounded-2xl border border-[#F4E8D9] bg-white px-4 py-3 text-sm font-bold text-[#302B29] outline-none transition-colors focus:border-[#075f5b]"
      />

      <button
        onClick={onSearch}
        disabled={!selectedDate || loading}
        className="flex h-16 w-full items-center justify-center rounded-2xl bg-[#075f5b] px-4 py-4 text-base font-black text-white shadow-lg shadow-[#075f5b]/15 transition-colors hover:bg-[#044744] disabled:opacity-40"
      >
        {loading ? `오디오 코스 찾는 중... (${progress}/${total})` : '오디오 중심 코스 추천'}
      </button>
    </section>
  )
}
