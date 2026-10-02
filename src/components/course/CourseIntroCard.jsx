export default function CourseIntroCard({ intro, badges = [], imageUrl, title }) {
  if (!intro && badges.length === 0 && !imageUrl) return null

  return (
    <section className="mb-4 rounded-2xl border border-[#F4E8D9] bg-white/88 px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      {imageUrl && (
        <div className="mb-4 aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#eef6f1] sm:aspect-[16/9]">
          <img
            src={imageUrl}
            alt={title || ''}
            className="h-full w-full object-cover"
          />
        </div>
      )}
      {intro && <p className="text-pretty-ko mb-3 text-sm font-semibold leading-relaxed text-[#3f342c]">{intro}</p>}
      {badges.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {badges.map(badge => (
            <span
              key={badge.label}
              className={`inline-flex rounded-full px-2 py-1 text-xs font-bold ${
                badge.tone === 'gray'
                  ? 'bg-[#f3f0ec] text-[#6f6259]'
                  : 'bg-[#eef6f1] text-[#075f5b]'
              }`}
            >
              {badge.label}
            </span>
          ))}
        </div>
      )}
    </section>
  )
}
