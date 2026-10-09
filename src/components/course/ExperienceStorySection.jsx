import { useEffect, useMemo, useState } from 'react'

export default function ExperienceStorySection({
  character,
  displayTitle,
  story,
  speaking,
  activeCharIndex,
  isOpen,
  sectionNumber = 1,
  onSpeak,
  onStop,
  onToggleOpen,
}) {
  const [elapsed, setElapsed] = useState(0)
  const guideName = character?.name || 'OdiTrail'
  const avatarUrl = character?.assets?.moods?.guide || character?.assets?.icon
  const sentenceRanges = useMemo(() => getSentenceRanges(story), [story])
  const sentences = useMemo(() => sentenceRanges.map(sentence => sentence.text), [sentenceRanges])
  const totalDuration = useMemo(() => estimateDuration(story), [story])
  const hasSpeechBoundary = speaking && Number.isFinite(activeCharIndex)
  const currentSentence = hasSpeechBoundary
    ? getCurrentSentenceByCharIndex(sentenceRanges, activeCharIndex)
    : getCurrentSentence(sentences, elapsed, totalDuration)
  const progress = hasSpeechBoundary
    ? getCharProgress(story, activeCharIndex)
    : totalDuration ? Math.min(100, (elapsed / totalDuration) * 100) : 0
  const subtitleText = speaking && currentSentence
    ? currentSentence
    : '재생하면 라온의 이야기가 자막으로 표시돼요.'

  useEffect(() => {
    if (!speaking) return undefined

    const startedAt = Date.now()
    const timer = window.setInterval(() => {
      setElapsed(Math.min(totalDuration, (Date.now() - startedAt) / 1000))
    }, 250)

    return () => window.clearInterval(timer)
  }, [speaking, totalDuration])

  if (!story) return null

  function handlePlaybackToggle() {
    if (speaking) {
      onStop()
      return
    }

    setElapsed(0)
    onSpeak()
  }

  return (
    <section className="mb-5 border-b border-[#d8d0c8] pb-5 lg:mb-4 lg:rounded-[1.25rem] lg:border lg:border-[#cfe3d9] lg:bg-gradient-to-br lg:from-[#eef6f1] lg:via-white lg:to-[#FFFAF5] lg:px-5 lg:py-4 lg:shadow-[0_10px_22px_rgba(48,43,41,0.05)]">
      <div className="flex items-start gap-3 sm:gap-4">
        {avatarUrl && (
          <img
            src={avatarUrl}
            alt={`${guideName} 캐릭터`}
            className="h-14 w-14 shrink-0 rounded-2xl border border-white bg-white object-cover shadow-sm sm:h-16 sm:w-16 lg:h-20 lg:w-20"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-base font-black leading-snug text-[#075f5b] lg:text-xs">{sectionNumber}. {guideName}의 {displayTitle} 이야기</p>
          <p className="mt-2 text-pretty-ko text-sm font-semibold leading-relaxed text-[#5f5248]">
            {displayTitle}을 천천히 둘러보며, {guideName}이 들려주는 이야기를 들어보세요.
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[#d9ece4] bg-white/80 p-3">
        <div className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-3 sm:flex">
          <button
            type="button"
            onClick={handlePlaybackToggle}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#075f5b] text-sm font-black text-white shadow-sm transition-colors hover:bg-[#044744]"
            aria-label={speaking ? '라온 이야기 일시정지' : '라온 이야기 재생'}
          >
            {speaking ? 'Ⅱ' : '▶'}
          </button>
          <span className="w-20 shrink-0 text-xs font-black text-[#6f6259]">
            {formatTime(elapsed)} / {formatTime(totalDuration)}
          </span>
          <div className="h-1.5 min-w-0 overflow-hidden rounded-full bg-[#d9d9d9] sm:flex-1">
            <div className="h-full rounded-full bg-[#075f5b]" style={{ width: `${progress}%` }} />
          </div>
          <button
            type="button"
            onClick={onToggleOpen}
            className="col-span-3 inline-flex min-h-10 w-fit items-center justify-center justify-self-start gap-1.5 rounded-full border border-[#cfe3d9] bg-white/80 px-3.5 py-2 text-xs font-black text-[#075f5b] transition-colors hover:bg-[#eef6f1] sm:col-span-1 sm:shrink-0"
          >
            {isOpen ? '전체 대본 접기' : '전체 대본 보기'}
            <span aria-hidden="true" className="text-[10px] leading-none">
              {isOpen ? '⌃' : '⌄'}
            </span>
          </button>
        </div>

        <div className="mt-3 rounded-xl bg-[#e7f3ed] px-3 py-3">
          <p className="text-xs font-black text-[#075f5b]">지금 들리는 이야기</p>
          <p className={`mt-1 text-pretty-ko text-sm font-bold leading-relaxed ${
            speaking && currentSentence ? 'text-[#075f5b]' : 'text-[#6f6259]'
          }`}>
            {subtitleText}
          </p>
        </div>
      </div>

      {isOpen && (
        <div className="mt-3 rounded-2xl border border-[#d9ece4] bg-white/86 px-4 py-4">
          <p className="mb-2 text-xs font-black text-[#075f5b]">전체 대본</p>
          <div className="space-y-3">
            {chunkSentences(sentences).map((paragraph, index) => (
              <p key={`${paragraph.slice(0, 24)}-${index}`} className="text-pretty-ko text-sm font-semibold leading-7 text-[#3f342c]">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

function getSentenceRanges(text = '') {
  const source = String(text || '')
  const ranges = []
  const pattern = /\S[\s\S]*?(?:[.!?。！？]+|[요다죠까](?=\s|$)|(?=\n|$))/g
  let match = pattern.exec(source)

  while (match) {
    const rawText = match[0]
    const leadingWhitespaceLength = rawText.length - rawText.trimStart().length
    const sentenceText = rawText.trim()

    if (sentenceText) {
      const start = match.index + leadingWhitespaceLength
      ranges.push({
        text: sentenceText,
        start,
        end: start + sentenceText.length,
      })
    }

    match = pattern.exec(source)
  }

  const fallback = source.trim()
  return ranges.length ? ranges : fallback ? [{ text: fallback, start: 0, end: source.length }] : []
}

function chunkSentences(sentences, size = 2) {
  const chunks = []
  for (let index = 0; index < sentences.length; index += size) {
    chunks.push(sentences.slice(index, index + size).join(' '))
  }
  return chunks
}

function estimateDuration(text = '') {
  const letters = String(text).replace(/\s/g, '').length
  return Math.max(18, Math.round(letters / 5.2))
}

function getCurrentSentence(sentences, elapsed, duration) {
  if (!sentences.length) return ''
  const index = Math.min(sentences.length - 1, Math.floor((elapsed / Math.max(duration, 1)) * sentences.length))
  return sentences[index]
}

function getCurrentSentenceByCharIndex(sentenceRanges, charIndex) {
  if (!sentenceRanges.length) return ''
  const safeCharIndex = Math.max(0, charIndex || 0)
  const currentSentence = sentenceRanges.find(sentence => safeCharIndex < sentence.end)

  return (currentSentence || sentenceRanges[sentenceRanges.length - 1]).text
}

function getCharProgress(text = '', charIndex) {
  const totalLength = String(text || '').length
  if (!totalLength) return 0
  return Math.min(100, (Math.max(0, charIndex || 0) / totalLength) * 100)
}

function formatTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(seconds || 0))
  const minutes = Math.floor(safeSeconds / 60)
  const remainingSeconds = String(safeSeconds % 60).padStart(2, '0')
  return `${minutes}:${remainingSeconds}`
}
