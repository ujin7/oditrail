export default function CourseIntroCard({ intro, badges = [], imageUrl, title }) {
  if (!intro && badges.length === 0 && !imageUrl) return null

  return (
    <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
      {imageUrl && (
        <div className="mb-4 aspect-[16/10] w-full overflow-hidden rounded-xl bg-gray-100 sm:aspect-[16/9]">
          <img
            src={imageUrl}
            alt={title || ''}
            className="h-full w-full object-cover"
          />
        </div>
      )}
      {intro && <p className="text-pretty-ko text-sm text-gray-700 leading-relaxed mb-3">{intro}</p>}
      {badges.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {badges.map(badge => (
            <span
              key={badge.label}
              className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${
                badge.tone === 'gray'
                  ? 'bg-gray-100 text-gray-500'
                  : 'bg-emerald-50 text-emerald-600'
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
