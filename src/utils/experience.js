import { experienceContents } from '../data/experienceContents'
import { supabase } from '../lib/supabase'
import { logHandledError } from './errors'

export const EXPERIENCE_REGION_FALLBACKS = ['구미', '안동', '경주']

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
      .from('experience_contents')
      .select('region')
      .eq('is_active', true)

    if (error) throw error

    const regions = [...new Set(data?.map(item => item.region).filter(Boolean))]
    return regions.length ? regions : EXPERIENCE_REGION_FALLBACKS
  } catch (error) {
    logHandledError('Supabase 체험 지역 조회 실패:', error)
    return EXPERIENCE_REGION_FALLBACKS
  }
}

export async function getExperienceContentsByRegionFromDB(regionName) {
  const keyword = regionName?.trim()
  if (!keyword) return []
  if (!supabase) return getLocalExperienceContentsByRegion(keyword)

  try {
    const { data, error } = await supabase
      .from('experience_contents')
      .select('id, title, api_title, region, category, intro, story, mission, question, tags, thumbnail_url, image_url, sort_order')
      .eq('is_active', true)
      .ilike('region', `%${normalizeRegionName(keyword)}%`)
      .order('sort_order', { ascending: true })
      .order('title', { ascending: true })

    if (error) throw error
    return data?.length ? data : getLocalExperienceContentsByRegion(keyword)
  } catch (error) {
    logHandledError('Supabase 지역별 체험 콘텐츠 조회 실패:', error)
    return getLocalExperienceContentsByRegion(keyword)
  }
}

export async function findExperienceContentFromDB(name) {
  const keyword = name?.trim()
  if (!keyword) return null
  if (!supabase) return findExperienceContent(keyword)

  try {
    const exactMatch = await findExactExperienceMatch(keyword)
    if (exactMatch) return exactMatch

    const partialMatch = await findPartialExperienceMatch(keyword)
    if (partialMatch) return partialMatch

    const { data: activeContents, error: activeError } = await supabase
      .from('experience_contents')
      .select('*')
      .eq('is_active', true)

    if (activeError) throw activeError

    return activeContents?.find(content => {
      const title = content.title?.trim()
      const apiTitle = content.api_title?.trim()
      return (title && keyword.includes(title)) || (apiTitle && keyword.includes(apiTitle))
    }) || findExperienceContent(keyword)
  } catch (error) {
    logHandledError('Supabase 체험 콘텐츠 조회 실패:', error)
    return findExperienceContent(keyword)
  }
}

async function findExactExperienceMatch(keyword) {
  const titleMatch = await findSingleExperienceByFilter(query =>
    query.eq('title', keyword)
  )
  if (titleMatch) return titleMatch

  return findSingleExperienceByFilter(query =>
    query.eq('api_title', keyword)
  )
}

async function findPartialExperienceMatch(keyword) {
  const escapedKeyword = escapeIlikePattern(keyword)
  const titleMatch = await findSingleExperienceByFilter(query =>
    query.ilike('title', `%${escapedKeyword}%`)
  )
  if (titleMatch) return titleMatch

  return findSingleExperienceByFilter(query =>
    query.ilike('api_title', `%${escapedKeyword}%`)
  )
}

async function findSingleExperienceByFilter(applyFilter) {
  const query = supabase
    .from('experience_contents')
    .select('*')
    .eq('is_active', true)
    .limit(1)

  const { data, error } = await applyFilter(query)

  if (error) throw error
  return data?.[0] || null
}

function escapeIlikePattern(value = '') {
  return value.replace(/[%_]/g, match => `\\${match}`)
}

function normalizeRegionName(regionName) {
  return regionName.replace(/[시군구]$/, '')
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
    parts.push(`${spotName || '이 장소'}의 해설을 시작합니다.`)
    parts.push(apiScript)
  }

  return parts.filter(Boolean).join('\n\n')
}

export function speakText(text) {
  if (!window.speechSynthesis || !text?.trim()) return

  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ko-KR'
  utterance.rate = 0.9
  window.speechSynthesis.speak(utterance)
}

export function stopSpeaking() {
  window.speechSynthesis?.cancel()
}
