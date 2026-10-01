import { experienceContents } from '../data/experienceContents'
import { supabase } from '../lib/supabase'
import { logHandledError } from './errors'

export const EXPERIENCE_REGION_FALLBACKS = ['경주']

const SPOT_SELECT = [
  'spot_id',
  'spot_name',
  'api_title',
  'city',
  'category',
  'tags',
  'lat',
  'lng',
  'thumbnail_url',
  'hero_url',
  'sort_order',
  'is_active',
  'tourist_spot_images(image_url, source, source_url, sort_order)',
].join(', ')

export function findExperienceContent(name) {
  const keyword = name?.trim()
  if (!keyword) return null

  if (experienceContents[keyword]) return experienceContents[keyword]

  const matchedKey = Object.keys(experienceContents).find(key =>
    key.includes(keyword) || keyword.includes(key)
  )

  return matchedKey ? experienceContents[matchedKey] : null
}

export async function getExperienceRegionsFromDB() {
  if (!supabase) return EXPERIENCE_REGION_FALLBACKS

  try {
    const { data, error } = await supabase
      .from('tourist_spots')
      .select('city')
      .eq('is_active', true)

    if (error) throw error

    const regions = [...new Set(data?.map(item => item.city).filter(Boolean))]
    return regions.length ? regions : EXPERIENCE_REGION_FALLBACKS
  } catch (error) {
    logHandledError('Supabase tourist_spots region query failed:', error)
    return EXPERIENCE_REGION_FALLBACKS
  }
}

export async function getExperienceContentsByRegionFromDB(regionName) {
  const keyword = regionName?.trim()
  if (!keyword) return []
  if (!supabase) return getLocalExperienceContentsByRegion(keyword)

  try {
    const { data, error } = await supabase
      .from('tourist_spots')
      .select(SPOT_SELECT)
      .eq('is_active', true)
      .ilike('city', `%${normalizeRegionName(keyword)}%`)
      .order('sort_order', { ascending: true })
      .order('spot_name', { ascending: true })

    if (error) throw error

    const contents = await attachGuideAndMission(data || [])
    return contents.length ? contents : getLocalExperienceContentsByRegion(keyword)
  } catch (error) {
    logHandledError('Supabase tourist_spots content query failed:', error)
    return getLocalExperienceContentsByRegion(keyword)
  }
}

export async function findExperienceContentFromDB(name) {
  const keyword = name?.trim()
  if (!keyword) return null
  if (!supabase) return findExperienceContent(keyword)

  try {
    const exactMatch = await findNewExactExperienceMatch(keyword)
    if (exactMatch) return exactMatch

    const partialMatch = await findNewPartialExperienceMatch(keyword)
    if (partialMatch) return partialMatch

    const { data: activeContents, error: activeError } = await supabase
      .from('tourist_spots')
      .select(SPOT_SELECT)
      .eq('is_active', true)

    if (activeError) throw activeError

    const matchedSpot = activeContents?.find(content => {
      const title = content.spot_name?.trim()
      const apiTitle = content.api_title?.trim()
      return (title && keyword.includes(title)) || (apiTitle && keyword.includes(apiTitle))
    })

    return matchedSpot
      ? attachGuideAndMission([matchedSpot]).then(items => items[0] || null)
      : findExperienceContent(keyword)
  } catch (error) {
    logHandledError('Supabase tourist_spots content match failed:', error)
    return findExperienceContent(keyword)
  }
}

async function findNewExactExperienceMatch(keyword) {
  const spotNameMatch = await findSingleNewExperienceByFilter(query =>
    query.eq('spot_name', keyword)
  )
  if (spotNameMatch) return spotNameMatch

  return findSingleNewExperienceByFilter(query =>
    query.eq('api_title', keyword)
  )
}

async function findNewPartialExperienceMatch(keyword) {
  const escapedKeyword = escapeIlikePattern(keyword)
  const spotNameMatch = await findSingleNewExperienceByFilter(query =>
    query.ilike('spot_name', `%${escapedKeyword}%`)
  )
  if (spotNameMatch) return spotNameMatch

  return findSingleNewExperienceByFilter(query =>
    query.ilike('api_title', `%${escapedKeyword}%`)
  )
}

async function findSingleNewExperienceByFilter(applyFilter) {
  const query = supabase
    .from('tourist_spots')
    .select(SPOT_SELECT)
    .eq('is_active', true)
    .limit(1)

  const { data, error } = await applyFilter(query)

  if (error) throw error
  if (!data?.[0]) return null

  const contents = await attachGuideAndMission([data[0]])
  return contents[0] || null
}

async function attachGuideAndMission(spots = []) {
  const spotIds = spots.map(spot => spot.spot_id).filter(Boolean)
  if (spotIds.length === 0) return []

  const [audioGuides, missions] = await Promise.all([
    getAudioGuidesBySpotIds(spotIds),
    getMissionsBySpotIds(spotIds),
  ])

  return spots.map(spot => mapSpotToExperience({
    spot,
    audioGuide: audioGuides.get(spot.spot_id),
    mission: missions.get(spot.spot_id),
  }))
}

async function getAudioGuidesBySpotIds(spotIds) {
  const { data, error } = await supabase
    .from('audio_guides')
    .select('spot_id, language, tid, tlid, has_official_audio, audio_url, intro, script, tts_script, tts_rate, tts_pitch, is_active, created_at')
    .in('spot_id', spotIds)
    .eq('is_active', true)
    .order('created_at', { ascending: true })

  if (error) throw error

  return makeFirstBySpotIdMap(data || [])
}

async function getMissionsBySpotIds(spotIds) {
  const { data, error } = await supabase
    .from('missions')
    .select('spot_id, content, question, difficulty, is_active, created_at')
    .in('spot_id', spotIds)
    .eq('is_active', true)
    .order('created_at', { ascending: true })

  if (error) throw error

  return makeFirstBySpotIdMap(data || [])
}

function makeFirstBySpotIdMap(items) {
  const map = new Map()

  items.forEach(item => {
    if (!item.spot_id || map.has(item.spot_id)) return
    map.set(item.spot_id, item)
  })

  return map
}

function mapSpotToExperience({ spot, audioGuide, mission }) {
  const detailImageUrls = getSpotDetailImageUrls(spot)

  return {
    id: spot.spot_id,
    spot_id: spot.spot_id,
    title: spot.spot_name,
    spot_name: spot.spot_name,
    api_title: spot.api_title,
    region: spot.city,
    city: spot.city,
    category: spot.category,
    intro: audioGuide?.intro || '',
    script: audioGuide?.script || '',
    story: audioGuide?.script || audioGuide?.tts_script || '',
    tts_script: audioGuide?.script || audioGuide?.tts_script || '',
    mission: mission?.content || '',
    question: mission?.question || '',
    difficulty: mission?.difficulty || 'normal',
    tags: spot.tags || [],
    thumbnail_url: spot.thumbnail_url,
    hero_url: spot.hero_url,
    detail_image_urls: detailImageUrls,
    detail_images: detailImageUrls.map(image_url => ({ image_url })),
    sort_order: spot.sort_order || 0,
    lat: spot.lat,
    lng: spot.lng,
    odii_tid: audioGuide?.tid || '',
    odii_tlid: audioGuide?.tlid || '',
    has_official_audio: Boolean(audioGuide?.has_official_audio),
    audio_url: audioGuide?.audio_url || '',
    tts_rate: audioGuide?.tts_rate,
    tts_pitch: audioGuide?.tts_pitch,
  }
}

function getSpotDetailImageUrls(spot = {}) {
  return [...(spot.tourist_spot_images || [])]
    .filter(image => image?.image_url)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map(image => image.image_url)
}

function escapeIlikePattern(value = '') {
  return value.replace(/[%_]/g, match => `\\${match}`)
}

function normalizeRegionName(regionName) {
  const normalized = String(regionName || '')
    .replace(/[시군구]$/, '')
    .trim()

  if (normalized.includes('경주') || normalized.includes('寃')) return '경주'
  return normalized
}

function getLocalExperienceContentsByRegion(regionName) {
  const keyword = normalizeRegionName(regionName)

  return Object.values(experienceContents).filter(content => {
    const region = normalizeRegionName(content.region || '')
    return region.includes(keyword) || keyword.includes(region)
  })
}

export function makeImmersiveScript({ spotName, apiScript, experience }) {
  const parts = []

  if (experience) {
    if (experience.intro) parts.push(experience.intro)
    if (experience.story) parts.push(experience.story)
    if (apiScript) parts.push(`공식 해설에서는 이렇게 소개합니다. ${apiScript}`)
    if (experience.mission) parts.push(`오늘의 미션입니다. ${experience.mission}`)
    if (experience.question) parts.push(`마지막 질문입니다. ${experience.question}`)
  } else if (apiScript) {
    parts.push(`${spotName || '장소'}의 해설을 시작합니다.`)
    parts.push(apiScript)
  }

  return parts.filter(Boolean).join('\n\n')
}

export function speakText(text, options = {}) {
  if (!window.speechSynthesis || !text?.trim()) return

  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ko-KR'
  utterance.rate = normalizeSpeechNumber(options.rate, 0.9, 0.1, 10)
  utterance.pitch = normalizeSpeechNumber(options.pitch, 1, 0, 2)
  window.speechSynthesis.speak(utterance)
}

export function stopSpeaking() {
  window.speechSynthesis?.cancel()
}

function normalizeSpeechNumber(value, fallback, min, max) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(Math.max(number, min), max)
}
