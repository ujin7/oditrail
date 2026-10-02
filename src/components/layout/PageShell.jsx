export default function PageShell({ children, className = '' }) {
  return (
    <div className={`min-h-dvh w-full px-4 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:min-h-[calc(100dvh-5rem)] lg:max-w-[1440px] lg:px-8 lg:py-8 lg:pb-12 ${className}`}>
      {children}
    </div>
  )
}
