export default function SpotNoticeBanner({ title, body, tone = 'amber' }) {
  if (!title && !body) return null

  const toneClass = tone === 'emerald'
    ? 'bg-[#eef6f1] border-[#cfe3d9] text-[#075f5b]'
    : 'bg-[#fff7e9] border-[#f4d8a8] text-[#7a4b20]'
  const bodyClass = tone === 'emerald' ? 'text-[#4f776d]' : 'text-[#88644F]'

  return (
    <div className={`${toneClass} mb-4 rounded-2xl border px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.04)]`}>
      {title && <p className="text-sm font-black">{title}</p>}
      {body && <p className={`mt-1 text-xs font-semibold leading-relaxed ${bodyClass}`}>{body}</p>}
    </div>
  )
}
