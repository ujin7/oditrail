export default function GreenPageHeader({
  title,
  description,
  backLabel,
  onBack,
  children,
  className = '',
  backgroundImageUrl = '',
}) {
  return (
    <header className={`gyeongju-hero relative overflow-hidden px-5 pb-6 pt-9 text-white lg:rounded-[32px] lg:px-10 lg:pb-10 lg:pt-12 lg:shadow-sm ${className}`}>
      {backgroundImageUrl && (
        <>
          <img
            src={backgroundImageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-[#033f3d]/75" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#033f3d]/80 via-[#033f3d]/55 to-[#033f3d]/35" />
        </>
      )}
      <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border border-white/20" />
      <div className="pointer-events-none absolute right-10 top-16 h-24 w-24 rounded-full border border-[#075f5b]/35" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-[#075f5b] via-[#8fb7a5] to-[#075f5b]" />

      <div className="relative z-10">
        {onBack && (
          <button onClick={onBack} className="mb-3 text-sm font-bold text-[#ffe2a3]">
            {backLabel || '?댁쟾?쇰줈'}
          </button>
        )}
        <p className="mb-2 text-xs font-black uppercase tracking-[0.18em] text-[#ffe2a3]">
          Gyeongju Audio Trail
        </p>
        {title && <h1 className="text-balance-ko text-2xl font-black lg:text-4xl">{title}</h1>}
        {description && (
          <p className="text-pretty-ko mt-2 max-w-2xl text-sm font-semibold leading-relaxed text-[#e8fbf5] lg:text-base">
            {description}
          </p>
        )}
        {children}
      </div>
    </header>
  )
}
