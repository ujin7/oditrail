export default function PageShell({ children, className = '' }) {
  return (
    <div className={`ot-page lg:min-h-[calc(100dvh-5rem)] ${className}`}>
      {children}
    </div>
  )
}
