export default function SpotNoticeBanner({ title, body, tone = 'amber' }) {
  if (!title && !body) return null

  const toneClass = tone === 'emerald'
    ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
    : 'bg-amber-50 border-amber-200 text-amber-800'
  const bodyClass = tone === 'emerald' ? 'text-emerald-700' : 'text-amber-700'

  return (
    <div className={`${toneClass} border rounded-2xl px-5 py-4 mb-4`}>
      {title && <p className="text-sm font-semibold">{title}</p>}
      {body && <p className={`text-xs mt-1 ${bodyClass}`}>{body}</p>}
    </div>
  )
}
