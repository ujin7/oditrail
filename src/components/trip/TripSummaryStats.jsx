export default function TripSummaryStats({ title = '여행 한눈에 보기', stats = [], className = '', variant = 'default' }) {
  const isCompact = variant === 'compact'

  return (
    <section className={className}>
      <p className={isCompact ? 'text-sm font-black text-gray-900' : 'text-base font-black text-gray-900'}>
        {title}
      </p>
      <div className={isCompact ? 'mt-4 grid grid-cols-2 gap-2.5' : 'mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4'}>
        {stats.map(stat => (
          <SummaryStat key={stat.label} compact={isCompact} {...stat} />
        ))}
      </div>
    </section>
  )
}

function SummaryStat({ label, value, helper, compact = false }) {
  return (
    <div className={compact ? 'rounded-2xl border border-[#F4E8D9] bg-[#FFFAF5]/72 px-3 py-3' : 'rounded-2xl bg-gray-50 px-4 py-4'}>
      <p className={compact ? 'text-[11px] font-black text-gray-400' : 'text-xs font-bold text-gray-400'}>{label}</p>
      <p className={compact ? 'mt-1 text-xl font-black leading-none text-gray-900' : 'mt-1 text-2xl font-black text-gray-900'}>{value}</p>
      <p className={compact ? 'mt-1 truncate text-[10px] font-bold text-gray-400' : 'mt-1 text-[11px] font-semibold text-gray-400'}>{helper}</p>
    </div>
  )
}
