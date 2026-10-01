import { createClient } from '@supabase/supabase-js'
import { logger } from '../utils/logger'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabaseStorageBucket = import.meta.env.VITE_SUPABASE_STORAGE_BUCKET || 'tourist-spots'

const missingEnvKeys = [
  !supabaseUrl && 'VITE_SUPABASE_URL',
  !supabaseKey && 'VITE_SUPABASE_ANON_KEY',
].filter(Boolean)

if (missingEnvKeys.length > 0) {
  logger.warn(
    `Supabase 환경변수가 없어 DB 체험 콘텐츠 조회를 건너뜁니다. 누락된 변수: ${missingEnvKeys.join(', ')}.`
  )
}

export const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey)
    : null

export function getSupabaseStoragePublicUrl(value) {
  const path = String(value || '').trim().replace(/^\/+/, '')
  if (!path || /^(https?:)?\/\//i.test(path) || /^(data|blob):/i.test(path)) return path
  if (!supabaseUrl) return path

  const encodedPath = path
    .split('/')
    .map(part => encodeURIComponent(part))
    .join('/')

  return `${supabaseUrl}/storage/v1/object/public/${supabaseStorageBucket}/${encodedPath}`
}
