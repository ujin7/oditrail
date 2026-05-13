export default function PageShell({ children, className = '' }) {
  return (
    <div className={`pb-20 lg:mx-auto lg:w-full lg:max-w-7xl lg:px-0 lg:pb-12 ${className}`}>
      {children}
    </div>
  )
}
