import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AUDIO_SPOTS, findAudioSpot } from '../api/audioSpots'
import { getAudioStories } from '../api/tourApi'
import {
  findExperienceContent,
  findExperienceContentFromDB,
  makeImmersiveScript,
  speakText,
  stopSpeaking,
} from '../utils/experience'
import { readSession, removeSession } from '../utils/session'

const LANGS = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
  { code: 'cn1', label: '中文' },
  { code: 'jp', label: '日本語' },
]

const AUDIO_URL_KEYS = [
  'audioURL',
  'audioFileUrl',
  'audioFileURL',
  'audioFile',
  'audioFilePath',
  'mp3Url',
  'mp3URL',
  'fileUrl',
  'fileURL',
  'soundUrl',
  'soundURL',
  'playUrl',
  'playURL',
  'listenUrl',
  'voiceUrl',
  'stAudioUrl',
  'stAudioFile',
]

export default function Audio() {
  const navigate = useNavigate()
  const [initialAudio] = useState(getInitialAudioState)
  const [langCode, setLangCode] = useState('ko')
  const [rawStories, setRawStories] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(initialAudio.error)
  const [currentSpot, setCurrentSpot] = useState(initialAudio.spot)
  const [keyword, setKeyword] = useState(initialAudio.keyword)
  const [searchResults, setSearchResults] = useState([])
  const [speakingStoryKey, setSpeakingStoryKey] = useState(null)
  const [dbExperience, setDbExperience] = useState(null)

  const fetchStories = useCallback(async (spot, lang) => {
    setLoading(true)
    setError(null)
    setRawStories([])
    stopSpeaking()
    setSpeakingStoryKey(null)

    try {
      const data = await getAudioStories({
        keyword: spot.title || keyword,
        tid: spot.tid,
        tlid: spot.tlid,
        langCode: lang,
      })
      const storyData = data.length ? data : [createFallbackStory(spot)]
      setRawStories(storyData)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [keyword])

  useEffect(() => stopSpeaking, [])

  useEffect(() => {
    if (!currentSpot) return

    let ignore = false
    findExperienceContentFromDB(currentSpot?.title || currentSpot?.name || keyword).then(experience => {
      if (!ignore) setDbExperience(experience)
    })

    return () => {
      ignore = true
    }
  }, [currentSpot, keyword])

  useEffect(() => {
    if (initialAudio.spot) {
      const timer = setTimeout(() => fetchStories(initialAudio.spot, 'ko'), 0)
      return () => clearTimeout(timer)
    }
  }, [fetchStories, initialAudio.spot])

  function handleLang(code) {
    setLangCode(code)
    if (currentSpot) fetchStories(currentSpot, code)
  }

  function handleSearch(e) {
    e.preventDefault()
    const query = keyword.trim()
    if (!query) return

    const results = AUDIO_SPOTS.filter(spot =>
      spot.title.includes(query) || spot.area.includes(query)
    )
    setSearchResults(results)
    setRawStories([])
    setCurrentSpot(null)
    setDbExperience(null)
    stopSpeaking()
    setSpeakingStoryKey(null)
    setError(null)
  }

  function handleSelectSpot(spot) {
    setCurrentSpot(spot)
    setSearchResults([])
    fetchStories(spot, langCode)
  }

  const stories = useMemo(() => rawStories.map(story => {
    const audioUrl = getStoryAudioUrl(story)
    const storyName = getStoryTitle(story) || currentSpot?.title || currentSpot?.name || keyword
    const localExperience =
      findExperienceContent(storyName) ||
      findExperienceContent(currentSpot?.title || currentSpot?.name || keyword)
    const experience = dbExperience || localExperience
    const immersiveScript = makeImmersiveScript({
      spotName: storyName,
      apiScript: getStoryScript(story),
      experience,
    })

    return {
      ...story,
      resolvedAudioUrl: audioUrl,
      immersiveScript,
      audioStatus: getAudioStatus({ audioUrl }),
      immersiveStatus: getImmersiveStatus({ experience, apiScript: getStoryScript(story) }),
      hasAudio: Boolean(audioUrl),
    }
  }), [currentSpot, dbExperience, keyword, rawStories])

  const officialAudioCount = stories.filter(story => story.audioStatus === 'official').length
  const immersiveAudioCount = stories.length
  const aiGeneratedCount = stories.filter(story => story.immersiveStatus === 'generated').length

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <button onClick={() => navigate(-1)} className="text-emerald-300 text-sm mb-2">
          뒤로
        </button>
        <h1 className="text-2xl font-bold">오디오 해설</h1>
        <p className="text-emerald-200 text-sm mt-1">
          관광지의 역사와 문화를 오디오와 대본으로 확인하세요.
        </p>
      </div>

      <div className="px-5 mt-5">
        <form onSubmit={handleSearch} className="flex gap-2 mb-4">
          <input
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            placeholder="관광지명 또는 지역명 검색"
            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-emerald-400"
          />
          <button
            type="submit"
            className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium"
          >
            검색
          </button>
        </form>

        <div className="flex gap-2 mb-5">
          {LANGS.map(lang => (
            <button
              key={lang.code}
              onClick={() => handleLang(lang.code)}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                langCode === lang.code ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>

        {currentSpot && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-4">
            <p className="text-xs text-emerald-600 font-semibold">현재 관광지</p>
            <p className="font-bold text-emerald-800">{currentSpot.title}</p>
            <p className="text-xs text-emerald-600">{currentSpot.area}</p>
          </div>
        )}

        {stories.length > 0 && (
          <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 mb-4">
            <p className="text-xs text-gray-500">
              공식 오디오 {officialAudioCount}개 · 몰입형 해설 {immersiveAudioCount}개
              {aiGeneratedCount > 0 ? ` · AI 생성 ${aiGeneratedCount}개` : ''}
            </p>
          </div>
        )}

        {searchResults.length > 0 && (
          <div className="flex flex-col gap-2 mb-5">
            <p className="text-sm font-semibold text-gray-500">검색 결과 {searchResults.length}개</p>
            {searchResults.map(spot => (
              <button
                key={`${spot.tid}-${spot.tlid}`}
                onClick={() => handleSelectSpot(spot)}
                className="flex items-center justify-between bg-white border border-gray-100 rounded-xl px-4 py-3 shadow-sm text-left"
              >
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{spot.title}</p>
                  <p className="text-xs text-gray-400">{spot.area}</p>
                </div>
                <span className="text-gray-300">›</span>
              </button>
            ))}
          </div>
        )}

        {searchResults.length === 0 && keyword && !currentSpot && !loading && !error && (
          <p className="text-center text-gray-400 mb-4">검색 결과가 없습니다.</p>
        )}

        {loading && <p className="text-center text-gray-400 mt-10">해설을 불러오는 중...</p>}
        {error && !loading && <p className="text-center text-red-400 mt-10">{error}</p>}

        <div className="flex flex-col gap-3">
          {stories.map(story => (
            <StoryCard
              key={getStoryKey(story)}
              story={story}
              isSpeaking={speakingStoryKey === getStoryKey(story)}
              onSpeak={() => {
                speakText(story.immersiveScript)
                setSpeakingStoryKey(getStoryKey(story))
              }}
              onStop={() => {
                stopSpeaking()
                setSpeakingStoryKey(null)
              }}
            />
          ))}
        </div>

        {!currentSpot && !loading && stories.length === 0 && searchResults.length === 0 && !error && (
          <div className="text-center mt-10">
            <p className="text-4xl mb-3">▶</p>
            <p className="text-gray-500 font-medium">관광지를 검색해보세요.</p>
            <p className="text-gray-400 text-sm mt-1">경북 주요 관광지 오디오 해설 제공</p>
          </div>
        )}
      </div>
    </div>
  )
}

function StoryCard({ story, isSpeaking, onSpeak, onStop }) {
  const [isScriptOpen, setIsScriptOpen] = useState(false)
  const audioUrl = story.resolvedAudioUrl
  const status = getStoryStatusLabel(story.audioStatus)
  const immersiveStatus = getImmersiveStatusLabel(story.immersiveStatus)
  const script = story.immersiveScript

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
      {story.imageUrl && (
        <img
          src={story.imageUrl}
          alt={story.title || story.audioTitle}
          className="w-full h-36 object-cover rounded-xl mb-3"
        />
      )}
      <p className="font-semibold text-gray-800">{story.audioTitle || story.title}</p>
      <p className={`text-xs font-semibold mt-1 ${status.className}`}>{status.label}</p>
      <p className="text-xs text-gray-400 mt-1 mb-3">
        {story.playTime
          ? `${Math.floor(Number(story.playTime) / 60)}분 ${Number(story.playTime) % 60}초`
          : '재생 시간 정보 없음'}
      </p>

      {audioUrl ? (
        <audio controls preload="none" src={audioUrl} className="w-full mt-3" />
      ) : (
        <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 mt-3">
          <p className="text-sm text-gray-500">{status.message}</p>
        </div>
      )}

      <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3 mt-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-emerald-700">몰입형 해설</p>
            {immersiveStatus.label && (
              <p className={`text-xs font-semibold mt-0.5 ${immersiveStatus.className}`}>
                {immersiveStatus.label}
              </p>
            )}
          </div>
          <button
            onClick={() => setIsScriptOpen(prev => !prev)}
            className="bg-white border border-emerald-200 text-emerald-700 px-3 py-2 rounded-lg text-xs font-semibold shrink-0"
          >
            {isScriptOpen ? '몰입형 해설 숨기기' : '몰입형 해설 보기'}
          </button>
        </div>

        {isScriptOpen && (
          <>
            <div className="flex gap-2 mt-3">
              <button
                onClick={onSpeak}
                className="bg-emerald-600 text-white px-3 py-2 rounded-lg text-xs font-semibold"
              >
                AI 몰입형 해설 듣기
              </button>
              <button
                onClick={onStop}
                className="bg-white border border-gray-200 text-gray-500 px-3 py-2 rounded-lg text-xs font-semibold"
              >
                정지
              </button>
            </div>

            {isSpeaking && <p className="text-xs text-emerald-600 mt-2">AI 해설을 재생 중입니다.</p>}
            <p className="text-xs text-gray-700 mt-3 leading-relaxed whitespace-pre-line">{script}</p>
          </>
        )}
      </div>
    </div>
  )
}

function getStoryAudioUrl(story) {
  if (typeof story.audioUrl === 'string' && story.audioUrl.trim()) {
    return normalizeAudioUrl(story.audioUrl)
  }

  const audioUrlKey = Object.keys(story).find(key => key.toLowerCase() === 'audiourl')
  if (audioUrlKey && typeof story[audioUrlKey] === 'string' && story[audioUrlKey].trim()) {
    return normalizeAudioUrl(story[audioUrlKey])
  }

  const audioRelatedUrlKey = Object.keys(story).find(key => {
    const lowerKey = key.toLowerCase()
    const value = story[key]
    return (
      lowerKey.includes('audio') &&
      lowerKey.includes('url') &&
      typeof value === 'string' &&
      value.trim()
    )
  })
  if (audioRelatedUrlKey) {
    return normalizeAudioUrl(story[audioRelatedUrlKey])
  }

  for (const key of AUDIO_URL_KEYS) {
    const value = story[key]
    if (typeof value === 'string' && value.trim()) {
      return normalizeAudioUrl(value)
    }
  }

  const urlLikeValue = Object.values(story).find(value =>
    typeof value === 'string' && /\.(mp3|m4a|wav|ogg)(\?|$)/i.test(value)
  )

  return urlLikeValue ? normalizeAudioUrl(urlLikeValue) : ''
}

function getAudioStatus({ audioUrl }) {
  if (audioUrl) return 'official'
  return 'missing'
}

function getImmersiveStatus({ experience, apiScript }) {
  if (experience) return 'content'
  if (apiScript?.trim()) return 'generated'
  return 'generated'
}

function getStoryStatusLabel(status) {
  if (status === 'official') {
    return {
      label: '공식 오디오',
      className: 'text-emerald-600',
      message: '',
    }
  }

  return {
    label: '공식 오디오 없음',
    className: 'text-gray-400',
    message: '공식 오디오 URL을 찾지 못했습니다.',
  }
}

function getImmersiveStatusLabel(status) {
  if (status === 'generated') {
    return {
      label: 'AI 생성',
      className: 'text-amber-600',
    }
  }

  return {
    label: '',
    className: '',
  }
}

function getStoryTitle(story) {
  return story.audioTitle || story.title || story.tourName || story.name || ''
}

function getStoryScript(story) {
  return story.script || story.audioScript || story.stScript || story.overview || story.contents || ''
}

function getStoryKey(story) {
  return story.stid || story.tid || story.title || story.audioTitle || story.fallbackId
}

function createFallbackStory(spot) {
  const title = spot?.title || '오디오 해설'
  return {
    fallbackId: `fallback-${title}`,
    title,
    audioTitle: title,
  }
}

function normalizeAudioUrl(value) {
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('//')) return `https:${trimmed}`
  return trimmed.replace(/^http:\/\//, 'https://')
}

function getInitialAudioState() {
  const savedSpot = readSession('audioSpot')
  const savedKeyword = sessionStorage.getItem('audioKeyword') || ''

  if (savedSpot) {
    removeSession('audioSpot')
    return { spot: savedSpot, keyword: '', error: null }
  }

  if (savedKeyword) {
    sessionStorage.removeItem('audioKeyword')
    const found = findAudioSpot(savedKeyword)
    return {
      spot: found,
      keyword: savedKeyword,
      error: found ? null : '해당 관광지의 오디오 해설 데이터를 찾지 못했습니다.',
    }
  }

  return { spot: null, keyword: '', error: null }
}

