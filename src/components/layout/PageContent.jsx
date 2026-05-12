export default function PageContent({ children, className = '' }) {
  return (
    <div className={`px-5 mt-5 ${className}`}>
      {children}
    </div>
  )
}
