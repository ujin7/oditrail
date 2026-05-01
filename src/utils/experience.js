import { experienceContents } from '../data/experienceContents'
import { supabase } from '../lib/supabase'

export const EXPERIENCE_REGION_FALLBACKS = ['구미', '청송', '안동', '경주']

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
    console.warn('Supabase 체험 지역 조회 실패:', error)
    return EXPERIENCE_REGION_FALLBACKS
  }
}

export async function getExperienceContentsByRegionFromDB(regionName) {
  const keyword = regionName?.trim()
  if (!keyword || !supabase) return []

  try {
    const { data, error } = await supabase
      .from('experience_contents')
      .select('title, region, intro, story, mission, question, tags')
      .eq('is_active', true)
      .ilike('region', `%${normalizeRegionName(keyword)}%`)
      .order('title', { ascending: true })

    if (error) throw error
    return data || []
  } catch (error) {
    console.warn('Supabase 지역별 체험 콘텐츠 조회 실패:', error)
    return []
  }
}

export async function findExperienceContentFromDB(name) {
  const keyword = name?.trim()
  if (!keyword || !supabase) return null

  try {
    const { data: exactMatch, error: exactError } = await supabase
      .from('experience_contents')
      .select('*')
      .eq('is_active', true)
      .eq('title', keyword)
      .maybeSingle()

    if (exactError) throw exactError
    if (exactMatch) return exactMatch

    const { data: partialMatches, error: partialError } = await supabase
      .from('experience_contents')
      .select('*')
      .eq('is_active', true)
      .ilike('title', `%${keyword}%`)
      .limit(1)

    if (partialError) throw partialError
    if (partialMatches?.[0]) return partialMatches[0]

    const { data: activeContents, error: activeError } = await supabase
      .from('experience_contents')
      .select('*')
      .eq('is_active', true)

    if (activeError) throw activeError

    return activeContents?.find(content => {
      const title = content.title?.trim()
      return title && keyword.includes(title)
    }) || null
  } catch (error) {
    console.warn('Supabase 체험 콘텐츠 조회 실패:', error)
    return null
  }
}

function normalizeRegionName(regionName) {
  return regionName.replace(/[시군구]$/, '')
}

export function makeImmersiveScript({ spotName, apiScript, experience }) {
  const parts = []

  if (experience) {
    parts.push(`${experience.title || spotName}에 도착했습니다.`)
    if (experience.intro) parts.push(experience.intro)
    if (experience.story) parts.push(experience.story)
    if (apiScript) parts.push(`공식 해설에서는 이렇게 소개합니다. ${apiScript}`)
    if (experience.mission) parts.push(`오늘의 미션입니다. ${experience.mission}`)
    if (experience.question) parts.push(`마지막 질문입니다. ${experience.question}`)
  } else if (apiScript) {
    parts.push(`${spotName || '이 장소'}의 해설을 시작합니다.`)
    parts.push(apiScript)
  } else {
    parts.push(`${spotName || '이 장소'}에 도착했습니다.`)
    parts.push('잠시 주변의 소리와 풍경에 집중해보세요. 발걸음을 늦추면 이 장소가 가진 분위기가 조금 더 선명하게 다가옵니다.')
    parts.push('오늘의 미션입니다. 가장 인상적인 장면 하나를 마음속에 남겨보세요.')
    parts.push('마지막 질문입니다. 이곳을 떠올렸을 때 가장 먼저 생각나는 감각은 무엇인가요?')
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
