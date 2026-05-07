import { createClient } from '@supabase/supabase-js'
import { logger } from '../utils/logger'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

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
