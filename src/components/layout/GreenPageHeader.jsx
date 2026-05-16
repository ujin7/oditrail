export default function GreenPageHeader({
  title,
  description,
  backLabel,
  onBack,
  children,
  className = '',
}) {
  return (
    <header className={`bg-emerald-700 px-5 pb-5 pt-9 text-white lg:rounded-[32px] lg:px-10 lg:pb-10 lg:pt-12 lg:shadow-sm ${className}`}>
      {onBack && (
        <button onClick={onBack} className="mb-2 text-sm font-semibold text-emerald-200">
          {backLabel || '이전으로'}
        </button>
      )}
      {title && <h1 className="text-balance-ko text-2xl font-black lg:text-4xl">{title}</h1>}
      {description && (
        <p className="text-pretty-ko mt-2 max-w-2xl text-sm font-semibold leading-relaxed text-emerald-100 lg:text-base">
          {description}
        </p>
      )}
      {children}
    </header>
  )
}
