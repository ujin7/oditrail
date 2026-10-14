import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const KAKAO_LOGIN_SCOPE = 'profile_nickname'

export function useKakaoAuth(redirectPath = '/my') {
  const [session, setSession] = useState(null)
  const [isAuthLoading, setIsAuthLoading] = useState(Boolean(supabase))
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    if (!supabase) {
      return undefined
    }

    let isMounted = true

    supabase.auth.getSession().then(({ data, error }) => {
      if (!isMounted) return

      if (error) {
        setAuthError('로그인 상태를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.')
      }

      setSession(data.session)
      setIsAuthLoading(false)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setIsAuthLoading(false)
      setAuthError('')
    })

    return () => {
      isMounted = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  async function loginWithKakao() {
    if (!supabase) {
      setAuthError('Supabase 환경 변수가 없어 카카오 로그인을 시작할 수 없어요.')
      return
    }

    setAuthError('')
    setIsAuthLoading(true)

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'kakao',
      options: {
        redirectTo: makeAuthRedirectUrl(redirectPath),
        scopes: KAKAO_LOGIN_SCOPE,
        queryParams: {
          scope: KAKAO_LOGIN_SCOPE,
        },
      },
    })

    if (error) {
      setAuthError('카카오 로그인을 시작하지 못했어요. 설정을 확인해 주세요.')
      setIsAuthLoading(false)
    }
  }

  async function logout() {
    if (!supabase) return

    setAuthError('')
    setIsAuthLoading(true)

    const { error } = await supabase.auth.signOut()

    if (error) {
      setAuthError('로그아웃하지 못했어요. 잠시 후 다시 시도해 주세요.')
    }

    setIsAuthLoading(false)
  }

  return {
    authError,
    isAuthLoading,
    loginWithKakao,
    logout,
    session,
    user: session?.user || null,
  }
}

function makeAuthRedirectUrl(redirectPath = '/my') {
  if (typeof window === 'undefined') return redirectPath

  return new URL(redirectPath, window.location.origin).toString()
}

export function getUserDisplayName(user) {
  return user?.user_metadata?.full_name
    || user?.user_metadata?.name
    || user?.user_metadata?.nickname
    || user?.email
    || 'OdiTrail 여행자'
}
