import { Link, useLocation } from 'react-router-dom'

const menus = [
  { path: '/', label: '홈', icon: HomeIcon, activePaths: ['/'] },
  { path: '/journey', label: '여행', icon: RouteIcon, activePaths: ['/journey', '/result', '/course-spot', '/journey-summary'] },
  { path: '/saved', label: '저장', icon: BookmarkIcon, activePaths: ['/saved'] },
  { path: '/my', label: '마이', icon: UserIcon, activePaths: ['/my'] },
]

export default function BottomNav() {
  const location = useLocation()

  return (
    <nav className="fixed bottom-0 left-0 z-50 flex h-[calc(4rem+env(safe-area-inset-bottom))] w-full items-start justify-around border-t border-[#F4E8D9] bg-[#FFFAF5]/95 px-2 pt-2 backdrop-blur lg:hidden">
      {menus.map(({ path, label, icon: Icon, activePaths }) => {
        const isActive = activePaths.some(activePath =>
          activePath === '/' ? location.pathname === '/' : location.pathname.startsWith(activePath)
        )

        return (
          <Link
            key={path}
            to={path}
            className={`relative flex min-w-16 flex-col items-center gap-1 rounded-2xl px-3 py-2 text-xs transition-colors ${
              isActive ? 'bg-[#075f5b] font-black text-white shadow-sm' : 'font-bold text-[#88644F]'
            }`}
          >
            <span className="relative leading-none">
              <Icon className="h-4 w-4" />
            </span>
            <span>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

function HomeIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 11.5 12 5l8 6.5" />
      <path d="M6.5 10.5V20h11v-9.5" />
      <path d="M10 20v-5h4v5" />
    </svg>
  )
}

function RouteIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 5h.01" />
      <path d="M18 19h.01" />
      <path d="M7 5c6 0 10 2 10 6 0 5-10 2-10 8" />
    </svg>
  )
}

function BookmarkIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 5.5A2.5 2.5 0 0 1 9.5 3h5A2.5 2.5 0 0 1 17 5.5V21l-5-3-5 3z" />
    </svg>
  )
}

function UserIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
      <path d="M5 21a7 7 0 0 1 14 0" />
    </svg>
  )
}
