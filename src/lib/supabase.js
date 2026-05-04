import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabaseEnvCheck = {
  hasUrl: Boolean(supabaseUrl),
  hasAnonKey: Boolean(supabaseKey),
}
const missingEnvKeys = [
  !supabaseUrl && 'VITE_SUPABASE_URL',
  !supabaseKey && 'VITE_SUPABASE_ANON_KEY',
].filter(Boolean)

console.log('[Supabase env check]', supabaseEnvCheck)

if (missingEnvKeys.length > 0) {
  console.warn(
    `Supabase 환경변수가 없어 DB 체험 콘텐츠 조회를 건너뜁니다. 누락된 변수: ${missingEnvKeys.join(', ')}. Vercel 배포 환경에도 동일한 이름으로 등록 후 재배포하세요.`
  )
}

export const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null
