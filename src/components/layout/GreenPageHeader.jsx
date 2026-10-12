import PageBackButton from './PageBackButton'

export default function GreenPageHeader({
  title,
  description,
  label = 'ODITRAIL',
  backLabel,
  onBack,
  children,
  className = '',
  backgroundImageUrl = '',
  imageCredit = null,
  variant = 'green',
}) {
  const isLight = variant === 'light'
  const imageCreditLabel = imageCredit?.source ? `사진 출처: ${imageCredit.source}` : ''

  return (
    <header className={`relative min-h-[184px] overflow-hidden rounded-[var(--radius-panel)] px-5 pb-6 pt-6 lg:min-h-[216px] lg:px-10 lg:pb-10 lg:pt-9 ${
      isLight
        ? 'border border-[#F4E8D9] bg-white/88 text-[#302B29] shadow-[0_12px_28px_rgba(48,43,41,0.08)] backdrop-blur'
        : 'gyeongju-hero text-white shadow-[0_12px_28px_rgba(48,43,41,0.10)]'
    } ${className}`}>
      {backgroundImageUrl && (
        <>
          <img
            src={backgroundImageUrl}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover ${isLight ? 'opacity-100' : ''}`}
            aria-hidden="true"
          />
          {isLight ? (
            <div className="absolute inset-0 bg-gradient-to-r from-[#FFFAF5]/82 via-[#FFFAF5]/42 to-[#FFFAF5]/5" />
          ) : (
            <>
              <div className="absolute inset-0 bg-[#033f3d]/75" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#033f3d]/80 via-[#033f3d]/55 to-[#033f3d]/35" />
            </>
          )}
        </>
      )}
      {backgroundImageUrl && imageCreditLabel && (
        <div className="absolute bottom-3 right-3 z-10 max-w-[min(24rem,calc(100%-1.5rem))] rounded-2xl bg-black/45 px-3 py-1.5 text-right text-[11px] font-bold leading-snug text-white shadow-sm backdrop-blur-sm">
          {imageCredit.source_url ? (
            <a
              href={imageCredit.source_url}
              target="_blank"
              rel="noreferrer"
              className="underline-offset-2 hover:underline"
            >
              {imageCreditLabel}
            </a>
          ) : (
            imageCreditLabel
          )}
        </div>
      )}
      {!isLight && (
        <>
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border border-white/20" />
          <div className="pointer-events-none absolute right-10 top-16 h-24 w-24 rounded-full border border-[#075f5b]/35" />
          <div className="pointer-events-none absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-[#075f5b] via-[#8fb7a5] to-[#075f5b]" />
        </>
      )}

      <div className="relative z-10">
        {onBack && (
          <PageBackButton onClick={onBack} dark={!isLight} className="mb-4">
            {backLabel || '이전으로'}
          </PageBackButton>
        )}
        <p className={`mb-2 text-xs font-black uppercase tracking-[0.18em] ${isLight ? 'text-[#88644F]' : 'text-[#ffe2a3]'}`}>
          {label}
        </p>
        {title && <h1 className="text-balance-ko text-2xl font-black leading-tight lg:text-4xl">{title}</h1>}
        {description && (
          <p className={`text-pretty-ko mt-2 max-w-2xl text-sm font-semibold leading-relaxed lg:text-base ${isLight ? 'text-[#6f6259]' : 'text-[#e8fbf5]'}`}>
            {description}
          </p>
        )}
        {children}
      </div>
    </header>
  )
}
