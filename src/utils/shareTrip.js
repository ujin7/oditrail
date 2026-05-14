import { getErrorMessage } from './errors'

const DEFAULT_PUBLIC_SITE_URL = 'https://oditrail.vercel.app'

export function makeSharedTripUrl(id) {
  const origin = window.location.origin
  const siteUrl = import.meta.env.VITE_PUBLIC_SITE_URL || (isLocalOrigin(origin) ? DEFAULT_PUBLIC_SITE_URL : origin)
  return `${siteUrl.replace(/\/$/, '')}/shared/${id}`
}

export function getShareTripErrorMessage(error) {
  const message = getErrorMessage(error, '')

  if (message.includes('shared_trips') || message.includes('relation')) {
    return '공유 테이블이 아직 준비되지 않았어요. Supabase에서 shared_trips SQL을 실행해주세요.'
  }

  if (message.includes('permission') || message.includes('policy') || message.includes('row-level security')) {
    return '공유 테이블 권한 설정이 필요해요. shared_trips RLS 정책을 확인해주세요.'
  }

  return '공유 링크를 만들지 못했어요. 잠시 후 다시 시도해주세요.'
}

function isLocalOrigin(origin) {
  return origin.includes('localhost') || origin.includes('127.0.0.1')
}
