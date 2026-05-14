import { Link, useLocation } from 'react-router-dom'

const menus = [
  { path: '/', label: '홈', icon: '⌂', activePaths: ['/'] },
  { path: '/journey', label: '여행', icon: '▶', activePaths: ['/journey', '/result', '/course-spot', '/journey-summary'] },
  { path: '/saved', label: '저장', icon: '□', activePaths: ['/saved'] },
  { path: '/my', label: '마이', icon: '○', activePaths: ['/my'] },
]

export default function BottomNav() {
  const location = useLocation()

  return (
    <nav className="fixed bottom-0 left-0 z-50 flex h-[calc(4rem+env(safe-area-inset-bottom))] w-full items-start justify-around border-t border-gray-200 bg-white px-2 pt-2 lg:hidden">
      {menus.map(({ path, label, icon, activePaths }) => {
        const isActive = activePaths.some(activePath =>
          activePath === '/' ? location.pathname === '/' : location.pathname.startsWith(activePath)
        )

        return (
          <Link
            key={path}
            to={path}
            className={`relative flex min-w-16 flex-col items-center gap-1 rounded-2xl px-3 py-2 text-xs transition-colors ${
              isActive ? 'bg-emerald-50 font-semibold text-emerald-600' : 'text-gray-400'
            }`}
          >
            <span className="relative text-xl leading-none">
              {icon}
            </span>
            <span>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
