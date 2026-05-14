import { Link, useLocation } from 'react-router-dom'

const menus = [
  { path: '/', label: '홈', activePaths: ['/'] },
  { path: '/journey', label: '여행', activePaths: ['/journey', '/result', '/course-spot', '/journey-summary'] },
  { path: '/saved', label: '저장', activePaths: ['/saved'] },
  { path: '/my', label: '마이', activePaths: ['/my'] },
]

export default function DesktopHeader() {
  const location = useLocation()

  return (
    <header className="hidden border-b border-gray-200 bg-white/95 backdrop-blur lg:block">
      <div className="mx-auto flex h-20 w-full max-w-[1440px] items-center justify-between px-8">
        <Link to="/" className="flex items-center gap-3" aria-label="OdiTrail home">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1a6b4a] text-lg font-black text-white">
            O
          </span>
          <span>
            <span className="block text-xl font-black leading-none text-gray-950">OdiTrail</span>
            <span className="mt-1 block text-xs font-bold text-emerald-700">감성 오디오 여행</span>
          </span>
        </Link>

        <nav className="flex items-center gap-2">
          {menus.map(({ path, label, activePaths }) => {
            const isActive = activePaths.some(activePath =>
              activePath === '/' ? location.pathname === '/' : location.pathname.startsWith(activePath)
            )

            return (
              <Link
                key={path}
                to={path}
                className={`rounded-full px-5 py-2.5 text-sm font-black transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-[#1a6b4a]'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                {label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
