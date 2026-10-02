export default function PageContent({ children, className = '' }) {
  return (
    <div className={`mx-auto mt-5 w-full max-w-[1320px] lg:px-0 ${className}`}>
      {children}
    </div>
  )
}
