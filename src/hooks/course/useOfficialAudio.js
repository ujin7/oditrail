import { useEffect, useMemo, useState } from 'react'
import { AUDIO_SPOTS, findAudioSpot } from '../../api/audioSpots'
import { getAudioStories } from '../../api/tourApi'
import { getAudioUrl, getImageUrl, getPlayableAudioItems } from '../../utils/audioUrl'
import { getErrorMessage, isRateLimitError, logHandledError, withFallback } from '../../utils/errors'
import { logger } from '../../utils/logger'
import {
  getSessionStorage,
  readJsonStorage,
  removeStorageItem,
  writeJsonStorage,
} from '../../utils/storage'

const NO_AUDIO = 'NO_AUDIO'
const AUDIO_CACHE_TTL = 1000 * 60 * 60
const AUDIO_CACHE_PREFIX = 'officialAudio:v6:'
const audioRequestCache = new Map()

export function useOfficialAudio({ item, spotKey, enabled, displayTitle }) {
  const [audioUrl, setAudioUrl] = useState('')
  const [error, setError] = useState('')
  const [stories, setStories] = useState([])

  const officialStory = useMemo(
    () => stories.find(story => getAudioUrl(story)) || stories[0],
    [stories]
  )
  const playableStories = useMemo(
    () => getPlayableAudioItems(stories),
    [stories]
  )
  const imageUrl = getImageUrl(officialStory)
  const title = officialStory?.audioTitle || officialStory?.title || displayTitle

  useEffect(() => {
    let ignore = false

    async function loadOfficialAudio() {
      setStories([])
      setAudioUrl('')
      setError('')

      if (!item || !spotKey || !enabled) return

      try {
        const normalizedSpotKey = normalizeSpotName(spotKey)
        const cacheKey = `${AUDIO_CACHE_PREFIX}${normalizedSpotKey}`
        const audioResult = await getOfficialAudioResult({ cacheKey, spot: item, spotKey })

        if (!ignore) {
          const nextStories = audioResult.stories || []
          setStories(prev => (areSameStories(prev, nextStories) ? prev : nextStories))
          setAudioUrl(prev => (prev === audioResult.url ? prev : audioResult.url))
          setError(prev => (prev === audioResult.error ? prev : audioResult.error || ''))
        }
      } catch (caughtError) {
        logHandledError('공식 오디오 조회 실패:', caughtError)
        if (!ignore) {
          setStories(prev => (prev.length === 0 ? prev : []))
          setAudioUrl(prev => (prev === '' ? prev : ''))
          setError(getErrorMessage(caughtError, '공식 오디오를 불러오지 못했습니다.'))
        }
      }
    }

    loadOfficialAudio()

    return () => {
      ignore = true
    }
  }, [enabled, item, spotKey])

  return {
    audioUrl,
    error,
    stories,
    officialStory,
    playableStories,
    imageUrl,
    title,
  }
}

function getMatchedAudioSpot(spot, experienceContent) {
  const matchName = getAudioKeyword(spot, experienceContent)
  const normalizedMatchName = normalizeSpotName(matchName)

  return spot?.audioSpot ||
    AUDIO_SPOTS.find(item => normalizeSpotName(item.title) === normalizedMatchName) ||
    findAudioSpot(matchName)
}

function getAudioKeyword(spot, experienceContent, matchedAudioSpot) {
  return experienceContent?.api_title ||
    spot?.experienceContent?.api_title ||
    spot?.api_title ||
    matchedAudioSpot?.title ||
    spot?.title ||
    spot?.name ||
    spot?.rlteTatsNm ||
    ''
}

async function getOfficialAudioResult({ cacheKey, spot, spotKey }) {
  const cachedAudio = readAudioCache(cacheKey)
  if (cachedAudio) {
    if (cachedAudio === NO_AUDIO) {
      logger.debug('officialAudioUrl:', '')
      return { stories: [], url: '', error: '' }
    }

    const url = typeof cachedAudio === 'string' ? cachedAudio : cachedAudio.url || ''
    logger.debug('officialAudioUrl:', url)
    return {
      stories: typeof cachedAudio === 'string' ? [] : cachedAudio.stories || [],
      url,
      error: typeof cachedAudio === 'string' ? '' : cachedAudio.error || '',
    }
  }

  if (!audioRequestCache.has(cacheKey)) {
    const request = fetchOfficialAudioResult({ cacheKey, spot, spotKey }).catch(error => {
      audioRequestCache.delete(cacheKey)
      throw error
    })
    audioRequestCache.set(cacheKey, request)
  }

  return audioRequestCache.get(cacheKey)
}

async function fetchOfficialAudioResult({ cacheKey, spot, spotKey }) {
  const audioContent = { api_title: spotKey, title: spotKey }
  const matchedAudioSpot = getMatchedAudioSpot(spot, audioContent)
  const directAudioUrl =
    getAudioUrl(spot) ||
    getAudioUrl(spot?.apiSpot) ||
    getAudioUrl(matchedAudioSpot)

  logger.debug('detail spot:', spot)
  logger.debug('matched audio spot:', matchedAudioSpot)

  if (directAudioUrl) {
    logger.debug('audio stories:', [])
    logger.debug('officialAudioUrl:', directAudioUrl)
    const directStory = {
      title: matchedAudioSpot?.title || spotKey,
      audioUrl: directAudioUrl,
    }
    const result = { stories: [directStory], url: directAudioUrl, error: '' }
    writeAudioCache(cacheKey, result)
    return result
  }

  if (!matchedAudioSpot) {
    logger.debug('no matched audio spot - skip official audio API')
    writeAudioCache(cacheKey, NO_AUDIO)
    return { stories: [], url: '', error: '' }
  }

  if (!matchedAudioSpot.tid || !matchedAudioSpot.tlid) {
    logger.debug('matched audio spot has no tid/tlid - skip official audio API')
    writeAudioCache(cacheKey, NO_AUDIO)
    return { stories: [], url: '', error: '' }
  }

  const stories = await getAudioStories({
    tid: matchedAudioSpot.tid,
    tlid: matchedAudioSpot.tlid,
    langCode: 'ko',
  })
  let nextStories = stories || []
  let playableStories = getPlayableAudioItems(nextStories)
  let url = getAudioUrl(playableStories[0])
  let canCacheNoAudio = true

  if (!url) {
    const fallbackResult = await withFallback(async () => {
      logger.debug('storyBasedList 오디오 없음 - keyword 재검색:', spotKey)
      const fallbackStories = await getAudioStories({ keyword: spotKey, langCode: 'ko' })
      return { stories: fallbackStories || [], error: null }
    }, error => ({ stories: [], error }), '공식 오디오 키워드 재검색 실패')

    if (fallbackResult.error) {
      canCacheNoAudio = false
      if (isRateLimitError(fallbackResult.error)) {
        return {
          stories: nextStories,
          url: '',
          error: '공식 오디오를 불러오지 못했습니다.',
        }
      }
    } else {
      nextStories = fallbackResult.stories
      playableStories = getPlayableAudioItems(nextStories)
      url = getAudioUrl(playableStories[0])
    }
  }

  logger.debug('audio stories:', nextStories)
  logger.debug('officialAudioUrl:', url)

  const result = { stories: playableStories.length ? playableStories : nextStories, url, error: '' }

  if (url || canCacheNoAudio) {
    writeAudioCache(cacheKey, url ? result : NO_AUDIO)
  }

  return result
}

function readAudioCache(cacheKey) {
  const storage = getSessionStorage()
  const cached = readJsonStorage(storage, cacheKey)
  if (!cached) return ''
  if (cached.expiresAt && cached.expiresAt < Date.now()) {
    removeStorageItem(storage, cacheKey)
    return ''
  }
  return cached.value || ''
}

function writeAudioCache(cacheKey, value) {
  writeJsonStorage(getSessionStorage(), cacheKey, {
    value,
    expiresAt: Date.now() + AUDIO_CACHE_TTL,
  })
}

function areSameStories(prevStories, nextStories) {
  if (prevStories.length !== nextStories.length) return false

  return prevStories.every((story, index) => {
    const nextStory = nextStories[index]
    return getStoryIdentity(story) === getStoryIdentity(nextStory)
  })
}

function getStoryIdentity(story) {
  if (!story) return ''
  return story.stlid || story.tlid || story.tid || story.title || story.name || getAudioUrl(story)
}

function normalizeSpotName(value = '') {
  return value.replace(/\s/g, '').trim()
}
