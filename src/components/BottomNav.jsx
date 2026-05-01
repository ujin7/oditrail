import { NavLink } from 'react-router-dom'

const menus = [
  { path: '/', label: '홈', icon: '⌂' },
  { path: '/date-search', label: '날짜', icon: '▦' },
  { path: '/region-select', label: '지역', icon: '◇' },
  { path: '/explore', label: '탐색', icon: '⌕' },
  { path: '/journey', label: '여정', icon: '▶' },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200 flex justify-around items-center h-16 z-50">
      {menus.map(({ path, label, icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center text-xs gap-1 px-3 py-2 rounded-lg transition-colors ${
              isActive ? 'text-emerald-600 font-semibold' : 'text-gray-400'
            }`
          }
        >
          <span className="text-xl">{icon}</span>
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
