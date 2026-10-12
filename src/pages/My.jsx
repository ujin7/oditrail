import { getUserDisplayName, useKakaoAuth } from '../hooks/useKakaoAuth'
import { getTripFallbackImage } from '../utils/tripImages'

export default function My() {
  const { authError, isAuthLoading, loginWithKakao, logout, session, user } = useKakaoAuth('/my')

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#FFFAF5] pb-[calc(5.75rem+env(safe-area-inset-bottom))] lg:pb-12">
      <header className="relative mx-auto min-h-[218px] w-full max-w-[760px] overflow-hidden px-5 pb-9 pt-10 lg:mt-6 lg:min-h-[230px] lg:rounded-[28px] lg:px-8 lg:pt-12">
        <img src={getTripFallbackImage()} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FFFAF5]/50 via-[#FFFAF5]/20 to-[#FFFAF5]/78" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFFAF5]/66 via-[#FFFAF5]/24 to-transparent" />
        <div className="absolute inset-0 bg-[#075f5b]/8" />
        <div className="relative z-10 pt-5 lg:pt-8">
          <p className="text-sm font-black text-[#075f5b]">OdiTrail</p>
          <h1 className="mt-2 text-[34px] font-black leading-tight text-[#111111] lg:text-5xl">계정 관리</h1>
          <p className="mt-2 max-w-xl text-sm font-semibold leading-relaxed text-[#302B29]">
            카카오 계정으로 로그인하고 저장한 여행을 이어볼 수 있어요.
          </p>
        </div>
      </header>

      <main className="mx-auto -mt-3 flex w-full max-w-[760px] flex-col gap-4 px-4 lg:mt-5 lg:px-8">
        <AccountCard
          authError={authError}
          isAuthLoading={isAuthLoading}
          loginWithKakao={loginWithKakao}
          logout={logout}
          session={session}
          user={user}
        />
      </main>
    </div>
  )
}

function AccountCard({ authError, isAuthLoading, loginWithKakao, logout, session, user }) {
  return (
    <section className="rounded-[18px] border border-[#F4E8D9] bg-white/92 px-4 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      <div className={session ? 'grid grid-cols-[3.75rem_minmax(0,1fr)_auto] items-center gap-3' : 'grid grid-cols-[3.75rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[3.75rem_minmax(0,1fr)_auto]'}>
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e5e5e5] text-white">
          <UserIcon className="h-8 w-8" />
        </div>
        {session ? (
          <div className="min-w-0">
            <p className="truncate text-base font-black text-[#302B29]">{getUserDisplayName(user)}님</p>
            <p className="mt-1 text-xs font-semibold text-[#6f6259]">카카오 계정으로 연결되어 있어요.</p>
          </div>
        ) : (
          <div className="min-w-0">
            <p className="text-base font-black text-[#302B29]">여행 기록을 안전하게 보관하세요</p>
            <p className="mt-1 text-xs font-semibold text-[#6f6259]">카카오 계정으로 저장한 여행을 이어볼 수 있어요.</p>
          </div>
        )}
        {session ? (
          <button
            onClick={logout}
            disabled={isAuthLoading}
            className="rounded-xl border border-[#F4E8D9] bg-white px-4 py-3 text-xs font-black text-[#6f6259] disabled:cursor-not-allowed disabled:opacity-60"
          >
            로그아웃
          </button>
        ) : (
          <button
            onClick={loginWithKakao}
            disabled={isAuthLoading}
            className="col-span-2 w-full rounded-xl bg-[#fee500] px-4 py-3 text-xs font-black text-[#191919] disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-1 sm:w-auto"
          >
            {isAuthLoading ? '확인 중' : '카카오로 시작하기'}
          </button>
        )}
      </div>
      {authError && (
        <p className="text-pretty-ko mt-3 text-xs font-bold leading-relaxed text-red-500">
          {authError}
        </p>
      )}
    </section>
  )
}

function UserIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 12a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4Zm0 2c-4 0-7 2.35-7 5.25 0 .63.5 1.15 1.13 1.15h11.74c.63 0 1.13-.52 1.13-1.15C19 16.35 16 14 12 14Z" />
    </svg>
  )
}
