import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const supabaseEnvCheck = {
  mode: import.meta.env.MODE,
  prod: import.meta.env.PROD,
  dev: import.meta.env.DEV,

  hasUrl: Boolean(supabaseUrl),
  hasAnonKey: Boolean(supabaseKey),

  urlPreview: supabaseUrl ? `${supabaseUrl.slice(0, 25)}...` : null,
  keyPreview: supabaseKey ? `${supabaseKey.slice(0, 8)}...${supabaseKey.slice(-6)}` : null,

  availableViteKeys: Object.keys(import.meta.env).filter(key =>
    key.startsWith('VITE_')
  ),
}

const missingEnvKeys = [
  !supabaseUrl && 'VITE_SUPABASE_URL',
  !supabaseKey && 'VITE_SUPABASE_ANON_KEY',
].filter(Boolean)

console.group('[Supabase env check]')
console.log(supabaseEnvCheck)
console.log('raw env keys:', Object.keys(import.meta.env))
console.groupEnd()

if (missingEnvKeys.length > 0) {
  console.warn(
    `Supabase 환경변수가 없어 DB 체험 콘텐츠 조회를 건너뜁니다. 누락된 변수: ${missingEnvKeys.join(', ')}.`
  )
}

export const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey)
    : null
