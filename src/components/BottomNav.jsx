import { Link, useLocation } from 'react-router-dom'

const menus = [
  { path: '/', label: '홈', icon: '⌂', activePaths: ['/'] },
  { path: '/explore', label: '탐색', icon: '⌕', activePaths: ['/explore'] },
  { path: '/journey', label: '여행', icon: '▶', activePaths: ['/journey', '/result', '/course-spot', '/journey-summary'] },
  { path: '/saved', label: '저장', icon: '□', activePaths: ['/saved'] },
  { path: '/my', label: '마이', icon: '○', activePaths: ['/my'] },
]

export default function BottomNav() {
  const location = useLocation()

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200 flex justify-around items-center h-16 z-50">
      {menus.map(({ path, label, icon, activePaths }) => {
        const isActive = activePaths.some(activePath =>
          activePath === '/' ? location.pathname === '/' : location.pathname.startsWith(activePath)
        )

        return (
          <Link
            key={path}
            to={path}
            className={`relative flex flex-col items-center text-xs gap-1 px-3 py-2 rounded-lg transition-colors ${
              isActive ? 'text-emerald-600 font-semibold' : 'text-gray-400'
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
