export default function PageContent({ children, className = '' }) {
  return (
    <div className={`mt-5 px-5 lg:px-0 ${className}`}>
      {children}
    </div>
  )
}
