import fs from 'node:fs'
import { createClient } from '@supabase/supabase-js'

const env = Object.fromEntries(
  fs.readFileSync('.env', 'utf8')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('#'))
    .map(line => {
      const index = line.indexOf('=')
      return [
        line.slice(0, index).trim(),
        line.slice(index + 1).trim().replace(/^['"]|['"]$/g, ''),
      ]
    })
)

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)
const region = process.argv[2] || '경주'
const normalizedRegion = region.replace(/[시군구]$/, '')

const { data: allRows, error: allError, count: totalCount } = await supabase
  .from('tourist_spots')
  .select('spot_id, spot_name, city, is_active, sort_order', { count: 'exact' })
  .order('city', { ascending: true })
  .order('sort_order', { ascending: true })
  .order('spot_name', { ascending: true })

if (allError) throw allError

const { data: appRows, error: appError, count: appCount } = await supabase
  .from('tourist_spots')
  .select('spot_id, spot_name, city, is_active, sort_order', { count: 'exact' })
  .eq('is_active', true)
  .ilike('city', `%${normalizedRegion}%`)
  .order('sort_order', { ascending: true })
  .order('spot_name', { ascending: true })

if (appError) throw appError

const byCityStatus = new Map()
for (const row of allRows || []) {
  const key = `${row.city || '(empty)'} / active=${row.is_active}`
  byCityStatus.set(key, (byCityStatus.get(key) || 0) + 1)
}

console.log(`total tourist_spots rows: ${totalCount}`)
console.log(`app query rows for "${region}": ${appCount}`)
console.log('\nDB rows by city/status:')
for (const [key, count] of byCityStatus) {
  console.log(`- ${key}: ${count}`)
}

console.log('\nRows returned by app query:')
for (const row of appRows || []) {
  console.log(`- [${row.sort_order ?? ''}] ${row.city} / ${row.spot_name} (${row.spot_id})`)
}
