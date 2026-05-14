export default function TripSummaryStats({ title = '여행 한눈에 보기', stats = [], className = '' }) {
  return (
    <section className={className}>
      <p className="text-base font-black text-gray-900">{title}</p>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(stat => (
          <SummaryStat key={stat.label} {...stat} />
        ))}
      </div>
    </section>
  )
}

function SummaryStat({ label, value, helper }) {
  return (
    <div className="rounded-2xl bg-gray-50 px-4 py-4">
      <p className="text-xs font-bold text-gray-400">{label}</p>
      <p className="mt-1 text-2xl font-black text-gray-900">{value}</p>
      <p className="mt-1 text-[11px] font-semibold text-gray-400">{helper}</p>
    </div>
  )
}
