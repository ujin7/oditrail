export default function PageHeader({
  title,
  description,
  backLabel,
  onBack,
  children,
}) {
  return (
    <header className="bg-emerald-700 text-white px-5 pt-12 pb-6">
      {onBack && (
        <button onClick={onBack} className="text-emerald-300 text-sm mb-2">
          {backLabel || '뒤로'}
        </button>
      )}
      {title && <h1 className="text-2xl font-bold">{title}</h1>}
      {description && <p className="text-emerald-200 text-sm mt-1">{description}</p>}
      {children}
    </header>
  )
}
