export default function PageShell({ children, className = '' }) {
  return (
    <div className={`pb-20 ${className}`}>
      {children}
    </div>
  )
}
