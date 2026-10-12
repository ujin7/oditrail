import { useEffect, useMemo, useRef, useState } from 'react'
import CharacterAvatar from '../character/CharacterAvatar'
import { useOfficialAudio } from '../../hooks/course/useOfficialAudio'
import { getAudioUrl, getImageUrl, normalizeImageUrl } from '../../utils/audioUrl'
import { speakText, stopSpeaking } from '../../utils/experience'
import { getImageCreditLabel, makeImageAttributionItems, makeUncreditedImageItem } from '../../utils/imageAttribution'
import { getDisplaySpotName } from '../../utils/spotName'
import { getCategoryKey } from './spotView'

export default function SpotPreviewPanel({
  character,
  error,
  experience,
  isSelected = false,
  loading,
  onClose,
  onSelect,
  regionName,
  spot,
}) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [duration, setDuration] = useState(null)
  const [currentTime, setCurrentTime] = useState(0)

  const rawName = spot?.tAtsNm || spot?.name || experience?.title || ''
  const name = getDisplaySpotName(rawName, regionName)
  const audioSpot = spot?.audioSpot || experience?.audioSpot
  const dbAudioUrl = getAudioUrl(experience) || getAudioUrl(audioSpot)
  const intro = experience?.intro || spot?.experienceContent?.intro || ''
  const script = experience?.script || experience?.story || experience?.tts_script || ''
  const hasRaonStory = Boolean(dbAudioUrl || script)
  const hasOfficialAudio = Boolean(
    experience?.has_official_audio ||
    experience?.odii_tid ||
    experience?.odii_tlid ||
    audioSpot
  )
  const hasMission = Boolean(experience?.mission)
  const address = getSpotAddress(spot, experience)
  const previewImageItems = getPreviewImageItems({ spot, experience })

  const previewItem = useMemo(() => {
    if (!spot) return null

    return {
      ...spot,
      name: rawName,
      title: rawName,
      rlteTatsNm: rawName,
      api_title: experience?.api_title,
      audioSpot,
      experienceContent: experience,
    }
  }, [audioSpot, experience, rawName, spot])

  const officialAudio = useOfficialAudio({
    item: previewItem,
    spotKey: experience?.api_title || rawName,
    enabled: Boolean(previewItem && hasOfficialAudio),
    displayTitle: name,
  })

  useEffect(() => {
    const audio = audioRef.current
    return () => {
      pauseAudioElement(audio)
      stopSpeaking()
    }
  }, [])

  if (!spot) return null

  const hasTravelContent = hasOfficialAudio || officialAudio.playableStories.length > 0 || hasMission

  function handleClose() {
    pauseAudioElement(audioRef.current)
    stopSpeaking()
    setPlaying(false)
    setCurrentTime(0)
    setDuration(null)
    onClose()
  }

  function handleSelect() {
    if (!isSelected) onSelect?.(spot)
    handleClose()
  }

  function handleToggleRaonStory() {
    if (dbAudioUrl && audioRef.current) {
      if (playing) {
        audioRef.current.pause()
        setPlaying(false)
        return
      }

      audioRef.current.play().then(() => {
        stopSpeaking()
        setPlaying(true)
      }).catch(() => {
        setPlaying(false)
      })
      return
    }

    if (!script) return

    if (playing) {
      stopSpeaking()
      setPlaying(false)
      return
    }

    speakText(script, {
      rate: experience?.tts_rate,
      pitch: experience?.tts_pitch,
      onEnd: () => setPlaying(false),
      onError: () => setPlaying(false),
    })
    setPlaying(true)
  }

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/45 px-0 backdrop-blur-sm lg:px-8 lg:py-8">
      <section className="flex h-full flex-col overflow-hidden bg-[#fffaf2] shadow-2xl lg:mx-auto lg:max-w-2xl lg:rounded-[2rem]">
        <header className="relative bg-[#075f5b] px-6 pb-5 pt-6 text-white lg:px-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,255,255,0.14),transparent_34%)]" />
          <div className="relative flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-black text-white/90">관광지 미리보기</p>
              <h2 className="text-balance-ko mt-2 text-4xl font-black leading-tight tracking-normal">
                {name}
              </h2>
              <span className="mt-3 inline-flex rounded-full bg-[#fff4dc] px-4 py-1.5 text-sm font-black text-[#075f5b]">
                {getPreviewCategoryLabel(spot, experience)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/18 text-3xl font-light leading-none text-white transition-colors hover:bg-white/28"
              aria-label="미리보기 닫기"
            >
              ×
            </button>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto pb-4">
          {loading && <LoadingPreview />}

          {!loading && error && (
            <section className="mx-5 mt-5 rounded-2xl border border-red-100 bg-red-50 px-5 py-4">
              <p className="text-sm font-bold text-red-500">{error}</p>
            </section>
          )}

          {!loading && !error && (
            <>
              <PreviewImageSlider
                key={`${rawName}-${previewImageItems.map(image => image.url).join('|')}`}
                images={previewImageItems}
                name={name}
              />
              <div className="flex flex-col gap-3 px-5 pb-4 pt-3 lg:px-7">
                <IntroCard address={address} intro={intro} name={name} />
                {hasRaonStory && (
                  <RaonStoryCard
                    audioRef={audioRef}
                    audioUrl={dbAudioUrl}
                    character={character}
                    currentTime={currentTime}
                    duration={duration}
                    name={name}
                    onEnded={() => setPlaying(false)}
                    onLoadedMetadata={event => setDuration(getFiniteDuration(event.currentTarget.duration))}
                    onTimeUpdate={event => setCurrentTime(event.currentTarget.currentTime || 0)}
                    onToggle={handleToggleRaonStory}
                    playing={playing}
                  />
                )}
                {hasTravelContent && (
                  <TravelContentCard hasMission={hasMission} hasOfficialAudio={hasOfficialAudio || officialAudio.playableStories.length > 0} />
                )}
              </div>
            </>
          )}
        </main>

        <footer className="border-t border-[#f0e6d9] bg-[#fffaf2]/96 px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:px-7">
          <button
            type="button"
            onClick={handleSelect}
            className="h-14 w-full rounded-2xl bg-[#00776d] px-5 text-base font-black text-white shadow-[0_10px_24px_rgba(0,119,109,0.2)] transition-colors hover:bg-[#075f5b]"
          >
            {isSelected ? '선택된 관광지' : '이 관광지 선택하기'}
          </button>
        </footer>
      </section>
    </div>
  )
}

function PreviewImageSlider({ images = [], name }) {
  const [activeIndex, setActiveIndex] = useState(0)

  if (images.length === 0) return null

  const activeImage = images[Math.min(activeIndex, images.length - 1)] || images[0]
  const creditLabel = getImageCreditLabel(activeImage)

  return (
    <section className="bg-[#fffaf2]">
      <div className="relative aspect-[16/9] w-full bg-[#ece6da]">
        <img
          src={activeImage.url}
          alt={images.length > 1 ? `${name} 미리보기 ${activeIndex + 1}` : `${name} 미리보기`}
          className="h-full w-full object-cover"
        />
        {images.length > 1 && (
          <div className="absolute bottom-3 right-4 rounded-full bg-black/60 px-3 py-1 text-sm font-black text-white">
            {activeIndex + 1} / {images.length}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto rounded-t-[1.5rem] bg-[#fffaf2] px-5 pb-3 pt-3 lg:px-7">
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`h-16 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition-colors ${
                index === activeIndex ? 'border-[#00776d]' : 'border-transparent'
              }`}
              aria-label={`${name} 미리보기 이미지 ${index + 1}`}
            >
              <img src={image.url} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {creditLabel && (
        <div className="px-5 pb-3 lg:px-7">
          {activeImage.source_url ? (
            <a
              href={activeImage.source_url}
              target="_blank"
              rel="noreferrer"
              className="block break-keep text-[11px] font-bold leading-relaxed text-[#8a817a] underline-offset-2 hover:text-[#075f5b] hover:underline"
            >
              {creditLabel}
            </a>
          ) : (
            <p className="break-keep text-[11px] font-bold leading-relaxed text-[#8a817a]">
              {creditLabel}
            </p>
          )}
        </div>
      )}
    </section>
  )
}

function IntroCard({ address, intro, name }) {
  return (
    <section className="rounded-3xl bg-white/88 px-5 py-5 shadow-[0_12px_30px_rgba(48,43,41,0.07)] ring-1 ring-[#f0e6d9]">
      <p className="text-xs font-black text-[#00776d]">장소 소개</p>
      <h3 className="mt-2 text-xl font-black leading-snug text-[#302b29]">{name}</h3>
      <p className="text-pretty-ko mt-3 line-clamp-4 text-sm font-semibold leading-relaxed text-[#5f5248]">
        {intro || `${name}에서 경주의 이야기를 천천히 만나보세요.`}
      </p>
      {address && (
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#f6f4ef] px-4 py-3">
          <MapPinIcon className="h-5 w-5 shrink-0 text-[#00776d]" />
          <p className="line-clamp-2 text-sm font-bold text-[#5f5248]">{address}</p>
        </div>
      )}
    </section>
  )
}

function RaonStoryCard({
  audioRef,
  audioUrl,
  character,
  currentTime,
  duration,
  name,
  onEnded,
  onLoadedMetadata,
  onTimeUpdate,
  onToggle,
  playing,
}) {
  const progress = duration ? Math.min((currentTime / duration) * 100, 100) : 0

  return (
    <section className="rounded-3xl bg-[#eef8f0] px-5 py-4 shadow-[0_12px_30px_rgba(48,43,41,0.06)] ring-1 ring-[#dceee2]">
      {audioUrl && (
        <audio
          ref={audioRef}
          preload="metadata"
          src={audioUrl}
          onEnded={onEnded}
          onLoadedMetadata={onLoadedMetadata}
          onPause={onEnded}
          onTimeUpdate={onTimeUpdate}
        />
      )}
      <div className="flex items-center gap-4">
        <CharacterAvatar
          character={character}
          mood="guide"
          size="xl"
          imagePreference="hero"
          borderClassName="border-0"
          className="bg-transparent shadow-none"
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-black text-[#075f5b]">라온의 이야기</h3>
          <p className="mt-1 line-clamp-2 text-sm font-semibold leading-relaxed text-[#5f5248]">
            {name}에 담긴 이야기를 미리 들어보세요.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#00776d] text-white shadow-[0_8px_18px_rgba(0,119,109,0.22)]"
          aria-label={playing ? '라온 이야기 일시정지' : '라온 이야기 재생'}
        >
          {playing ? <PauseIcon className="h-5 w-5" /> : <PlayIcon className="ml-0.5 h-5 w-5" />}
        </button>
      </div>
      {duration && (
        <div className="mt-3 flex items-center gap-3 pl-[5.75rem]">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#d8ddd8]">
            <div className="h-full rounded-full bg-[#00776d]" style={{ width: `${progress}%` }} />
          </div>
          <p className="shrink-0 text-xs font-bold tabular-nums text-[#5f5248]">
            {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
          </p>
        </div>
      )}
    </section>
  )
}

function TravelContentCard({ hasMission, hasOfficialAudio }) {
  const parts = []
  if (hasOfficialAudio) parts.push('현장에서 들을 수 있는 자세한 오디오 해설')
  if (hasMission) parts.push('라온의 작은 미션')

  return (
    <section className="rounded-3xl bg-[#fff8e9] px-5 py-5 shadow-[0_12px_30px_rgba(48,43,41,0.06)] ring-1 ring-[#f5ead2]">
      <div className="flex gap-4">
        <SparkleIcon className="mt-0.5 h-9 w-9 shrink-0 text-[#f4bd38]" />
        <div className="min-w-0">
          <h3 className="text-base font-black text-[#075f5b]">여행에서 만날 콘텐츠</h3>
          <p className="text-pretty-ko mt-2 text-sm font-semibold leading-relaxed text-[#5f5248]">
            {parts.join('과 ')}이 준비되어 있어요.
          </p>
        </div>
      </div>
    </section>
  )
}

function LoadingPreview() {
  return (
    <div className="flex flex-col gap-4 px-5 py-5 lg:px-7">
      {[0, 1, 2].map(index => (
        <section key={index} className="rounded-3xl border border-[#f0e6d9] bg-white px-5 py-5 shadow-sm">
          <div className="h-3 w-24 rounded-full bg-[#eee8df]" />
          <div className="mt-4 h-5 w-1/2 rounded-full bg-[#eee8df]" />
          <div className="mt-4 h-3 w-full rounded-full bg-[#eee8df]" />
          <div className="mt-2 h-3 w-4/5 rounded-full bg-[#eee8df]" />
        </section>
      ))}
    </div>
  )
}

function getPreviewImageItems({ spot, experience }) {
  const creditedImages = makeImageAttributionItems([
    ...(experience?.detail_images || []),
    ...(experience?.tourist_spot_images || []),
    ...(spot?.detailImages || []),
    ...(spot?.tourist_spot_images || []),
    ...(spot?.experienceContent?.detail_images || []),
    ...(spot?.experienceContent?.tourist_spot_images || []),
  ])

  if (creditedImages.length > 0) return creditedImages

  const fallbackImages = [
    ...(experience?.detail_image_urls || []),
    ...(spot?.detailImageUrls || []),
    ...(spot?.detail_image_urls || []),
    experience?.thumbnail_url,
    spot?.thumbnailUrl,
    spot?.thumbnail_url,
    spot?.imageUrl,
    experience?.hero_url,
    spot?.heroUrl,
    spot?.hero_url,
    spot?.experienceContent?.hero_url,
    spot?.firstimage,
    spot?.firstImage,
    getImageUrl(spot),
  ]

  return fallbackImages
    .map(value => makeUncreditedImageItem(normalizeImageUrl(value || '')))
    .filter(Boolean)
    .filter((value, index, list) => list.findIndex(item => item.url === value.url) === index)
}

function getPreviewCategoryLabel(spot, experience) {
  const key = getCategoryKey(experience?.category || spot?.category || spot?.rlteCtgryLclsNm || spot?.rlteCtgryMclsNm || '')
  if (key === 'nature') return '자연'
  if (key === 'history') return '역사'
  return '관광'
}

function getSpotAddress(spot, experience) {
  return [
    experience?.detailed_address,
    experience?.address,
    spot?.detailed_address,
    spot?.address,
    spot?.addr1,
    spot?.addr,
  ].find(value => typeof value === 'string' && value.trim())?.trim() || ''
}

function getFiniteDuration(value) {
  return Number.isFinite(value) && value > 0 ? value : null
}

function formatAudioTime(value = 0) {
  const seconds = Math.max(0, Math.floor(value))
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}

function pauseAudioElement(audio) {
  if (!audio) return
  audio.pause()
}

function MapPinIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s7-5.3 7-12a7 7 0 0 0-14 0c0 6.7 7 12 7 12Z" />
      <circle cx="12" cy="9" r="2.4" />
    </svg>
  )
}

function PlayIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M8 5.8v12.4c0 .8.9 1.3 1.6.9l9.2-6.2c.6-.4.6-1.3 0-1.8L9.6 4.9C8.9 4.5 8 5 8 5.8Z" />
    </svg>
  )
}

function PauseIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M7 5.5A1.5 1.5 0 0 1 8.5 4h1A1.5 1.5 0 0 1 11 5.5v13A1.5 1.5 0 0 1 9.5 20h-1A1.5 1.5 0 0 1 7 18.5v-13Zm6 0A1.5 1.5 0 0 1 14.5 4h1A1.5 1.5 0 0 1 17 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-1a1.5 1.5 0 0 1-1.5-1.5v-13Z" />
    </svg>
  )
}

function SparkleIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 2.5 14.7 9l6.8 3-6.8 3L12 21.5 9.3 15l-6.8-3 6.8-3L12 2.5Zm7.6 0 .9 2.1 2 .9-2 .9-.9 2.1-.9-2.1-2-.9 2-.9.9-2.1Zm-15.2 13 .9 2.1 2 .9-2 .9-.9 2.1-.9-2.1-2-.9 2-.9.9-2.1Z" />
    </svg>
  )
}
