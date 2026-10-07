export default function CourseIntroCard({ intro, badges = [] }) {
  if (!intro && badges.length === 0) return null

  return (
    <section className="mb-5 border-b border-[#d8d0c8] pb-5 lg:mb-4 lg:rounded-[1.25rem] lg:border lg:border-[#F4E8D9] lg:bg-white/88 lg:px-5 lg:py-4 lg:shadow-[0_10px_22px_rgba(48,43,41,0.05)]">
      {intro && <p className="text-pretty-ko text-[15px] font-semibold leading-7 text-[#3f342c] lg:text-sm">{intro}</p>}
      {badges.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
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
