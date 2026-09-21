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
    <header className="hidden border-b border-[#ead6aa] bg-[#fff6e8]/90 backdrop-blur-xl lg:block">
      <div className="mx-auto flex h-20 w-full max-w-[1440px] items-center justify-between px-8">
        <Link to="/" className="flex items-center gap-3" aria-label="OdiTrail home">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#075f5b] text-lg font-black text-[#fff6e8] shadow-sm">
            O
          </span>
          <span>
            <span className="block text-xl font-black leading-none text-[#2b211b]">OdiTrail</span>
            <span className="mt-1 block text-xs font-bold text-[#8a5a18]">감성 오디오 여행</span>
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
                    ? 'bg-[#075f5b] text-white shadow-sm'
                    : 'text-[#5f5248] hover:bg-white/70 hover:text-[#2b211b]'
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
