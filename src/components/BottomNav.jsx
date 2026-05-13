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
    <nav className="fixed bottom-0 left-0 z-50 flex h-16 w-full items-center justify-around border-t border-gray-200 bg-white lg:sticky lg:top-8 lg:h-[calc(100vh-4rem)] lg:w-28 lg:shrink-0 lg:translate-x-0 lg:flex-col lg:justify-start lg:gap-3 lg:rounded-[32px] lg:border lg:border-gray-100 lg:px-3 lg:py-6 lg:shadow-sm">
      <Link
        to="/"
        className="hidden h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-lg font-black text-white lg:flex"
        aria-label="OdiTrail home"
      >
        O
      </Link>

      {menus.map(({ path, label, icon, activePaths }) => {
        const isActive = activePaths.some(activePath =>
          activePath === '/' ? location.pathname === '/' : location.pathname.startsWith(activePath)
        )

        return (
          <Link
            key={path}
            to={path}
            className={`relative flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-xs transition-colors lg:w-full lg:rounded-2xl lg:py-3 ${
              isActive ? 'font-semibold text-emerald-600 lg:bg-emerald-50' : 'text-gray-400 lg:hover:bg-gray-50 lg:hover:text-gray-600'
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
