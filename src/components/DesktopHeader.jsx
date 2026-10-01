import { Link, useLocation } from 'react-router-dom'
import { getUserDisplayName, useKakaoAuth } from '../hooks/useKakaoAuth'
import raonIconImage from '../assets/characters/raon/icon.webp'

const menus = [
  { path: '/', label: '홈', activePaths: ['/'] },
  { path: '/journey', label: '여행', activePaths: ['/journey', '/result', '/course-spot', '/journey-summary'] },
  { path: '/saved', label: '저장', activePaths: ['/saved'] },
  { path: '/my', label: '마이', activePaths: ['/my'] },
]

export default function DesktopHeader() {
  const location = useLocation()
  const { isAuthLoading, loginWithKakao, logout, session } = useKakaoAuth('/my')

  return (
    <header className="hidden border-b border-[#F4E8D9] bg-[#FFFAF5]/92 backdrop-blur-xl lg:block">
      <div className="mx-auto flex h-[72px] w-full max-w-[1320px] items-center justify-between px-8">
        <Link to="/" className="flex items-center gap-3" aria-label="OdiTrail home">
          <img
            src={raonIconImage}
            alt=""
            className="h-12 w-12 rounded-2xl object-contain shadow-sm"
            width="640"
            height="640"
            decoding="async"
          />
          <span>
            <span className="block text-xl font-black leading-none text-[#302B29]">OdiTrail</span>
            <span className="mt-1 block text-xs font-bold text-[#88644F]">감성 오디오 여행</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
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
                      : 'text-[#5f5248] hover:bg-white/70 hover:text-[#302B29]'
                  }`}
                >
                  {label}
                </Link>
              )
            })}
          </nav>

          {session ? (
            <div className="flex items-center gap-2 rounded-full border border-[#F4E8D9] bg-white/70 px-3 py-2">
              <span className="max-w-32 truncate text-xs font-black text-[#5f5248]">
                {getUserDisplayName(session.user)}
              </span>
              <button
                type="button"
                onClick={logout}
                disabled={isAuthLoading}
                className="rounded-full bg-[#FFFAF5] px-3 py-1.5 text-xs font-black text-[#075f5b] disabled:opacity-60"
              >
                로그아웃
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={loginWithKakao}
              disabled={isAuthLoading}
              className="rounded-full bg-[#fee500] px-5 py-2.5 text-sm font-black text-[#191919] shadow-sm disabled:opacity-60"
            >
              {isAuthLoading ? '확인 중...' : '카카오로 시작하기'}
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
