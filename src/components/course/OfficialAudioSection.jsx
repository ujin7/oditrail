import { useMemo, useRef, useState } from 'react'
import OfficialScriptToggle from '../OfficialScriptToggle'
import { getAudioUrl } from '../../utils/audioUrl'

export default function OfficialAudioSection({
  error,
  title,
  displayTitle,
  playableStories = [],
  audioUrl,
  fallbackScript,
  sectionNumber = 2,
}) {
  if (!audioUrl && !error) return null

  if (!audioUrl && error) {
    return (
      <section className="mb-4 rounded-[1.25rem] border border-[#F4E8D9] bg-white/88 px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
        <p className="text-xs font-black text-[#075f5b]">{sectionNumber}. 공식 오디오 해설</p>
        <h2 className="mt-1 text-sm font-black text-[#302B29]">공식 해설을 불러오지 못했어요</h2>
        <p className="mt-2 text-xs font-semibold text-[#6f6259]">{error}</p>
      </section>
    )
  }

  const stories = playableStories.length > 0
    ? playableStories
    : [{ title: title || displayTitle, audioUrl, script: fallbackScript }]

  return (
    <section className="mb-4 rounded-[1.25rem] border border-[#F4E8D9] bg-white/88 px-4 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)] sm:px-5">
      <p className="text-xs font-black text-[#075f5b]">{sectionNumber}. 공식 오디오 해설</p>
      <h2 className="mt-1 text-sm font-black leading-snug text-[#302B29]">역사와 의미를 더 깊이 들어보세요.</h2>
      <p className="mt-1 text-xs font-semibold leading-relaxed text-[#6f6259]">
        라온의 이야기와 분리된 관광 해설 콘텐츠입니다.
      </p>

      <div className="mt-4 flex flex-col gap-3">
        {stories.map((story, index) => (
          <OfficialAudioPlayer
            key={getStoryIdentity(story) || `${getAudioUrl(story)}-${index}`}
            story={story}
            fallbackTitle={title || displayTitle}
            fallbackScript={fallbackScript}
            index={index}
          />
        ))}
      </div>
    </section>
  )
}

function OfficialAudioPlayer({ story, fallbackTitle, fallbackScript, index }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const script = story?.script || fallbackScript || ''
  const sentences = useMemo(() => splitSentences(script), [script])
  const activeSentence = getCurrentSentence(sentences, currentTime, duration)
  const progress = duration ? Math.min(100, (currentTime / duration) * 100) : 0
  const audioSource = getAudioUrl(story)
  const playerTitle = getStoryTitle(story, index, fallbackTitle)

  async function togglePlayback() {
    const audio = audioRef.current
    if (!audio) return

    if (audio.paused) {
      await audio.play()
      return
    }

    audio.pause()
  }

  function handleSeek(event) {
    const nextTime = Number(event.target.value)
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = nextTime
    setCurrentTime(nextTime)
  }

  return (
    <div className="rounded-2xl border border-[#F4E8D9] bg-[#FFFAF5]/74 p-3">
      <p className="mb-2 text-xs font-black text-[#302B29]">{playerTitle}</p>
      <audio
        ref={audioRef}
        preload="none"
        src={audioSource}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={event => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={event => setDuration(event.currentTarget.duration || 0)}
      />
      <div className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2 shadow-sm">
        <button
          type="button"
          onClick={togglePlayback}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#075f5b] text-xs font-black text-white transition-colors hover:bg-[#044744]"
          aria-label={playing ? '공식 오디오 일시정지' : '공식 오디오 재생'}
        >
          {playing ? 'Ⅱ' : '▶'}
        </button>
        <span className="w-20 shrink-0 text-xs font-black text-[#6f6259]">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
        <input
          type="range"
          min="0"
          max={Math.max(duration, 0)}
          step="0.1"
          value={Math.min(currentTime, duration || 0)}
          onChange={handleSeek}
          className="min-w-0 flex-1 accent-[#075f5b]"
          aria-label="공식 오디오 재생 위치"
        />
        <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-[#d9d9d9] sm:block">
          <div className="h-full rounded-full bg-[#075f5b]" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {activeSentence && (
        <p className="mt-3 rounded-xl bg-white/86 px-3 py-2 text-pretty-ko text-sm font-semibold leading-relaxed text-[#075f5b]">
          {activeSentence}
        </p>
      )}

      <OfficialScriptToggle script={script} />
    </div>
  )
}

function getStoryIdentity(story) {
  if (!story) return ''
  return story.stlid || story.tlid || story.tid || story.title || story.name || getAudioUrl(story)
}

function getStoryTitle(story, index, fallbackTitle) {
  return story?.audioTitle || story?.title || story?.name || fallbackTitle || `공식 오디오 ${index + 1}`
}

function splitSentences(text = '') {
  return String(text)
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?。！？요다죠니다까])\s+/)
    .map(sentence => sentence.trim())
    .filter(Boolean)
}

function getCurrentSentence(sentences, currentTime, duration) {
  if (!sentences.length || !duration) return ''
  const index = Math.min(sentences.length - 1, Math.floor((currentTime / duration) * sentences.length))
  return sentences[index]
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00'
  const safeSeconds = Math.max(0, Math.floor(seconds || 0))
  const minutes = Math.floor(safeSeconds / 60)
  const remainingSeconds = String(safeSeconds % 60).padStart(2, '0')
  return `${minutes}:${remainingSeconds}`
}
