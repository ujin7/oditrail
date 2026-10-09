export default function PageBackButton({
  children,
  className = '',
  dark = false,
  onClick,
  type = 'button',
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`ot-back-control ${dark ? 'ot-back-control-dark' : ''} ${className}`}
    >
      <BackArrowIcon className="h-3.5 w-3.5" />
      <span>{children}</span>
    </button>
  )
}

function BackArrowIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.4"
    >
      <path d="M15 18 9 12l6-6" />
      <path d="M10 12h10" />
    </svg>
  )
}
