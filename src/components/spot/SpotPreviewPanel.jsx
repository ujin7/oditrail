import { useEffect, useMemo, useState } from 'react'
import CharacterGuide from '../character/CharacterGuide'
import { useOfficialAudio } from '../../hooks/course/useOfficialAudio'
import { getAudioUrl, getImageUrl, normalizeImageUrl } from '../../utils/audioUrl'
import { speakText, stopSpeaking } from '../../utils/experience'
import { getDisplaySpotName } from '../../utils/spotName'

export default function SpotPreviewPanel({
  character,
  error,
  experience,
  loading,
  onClose,
  regionName,
  spot,
}) {
  const [speaking, setSpeaking] = useState(false)
  const [scriptOpen, setScriptOpen] = useState(false)

  useEffect(() => stopSpeaking, [])

  const rawName = spot?.tAtsNm || spot?.name || ''
  const name = getDisplaySpotName(rawName, regionName)
  const audioSpot = spot?.audioSpot || experience?.audioSpot
  const dbAudioUrl = getAudioUrl(experience) || getAudioUrl(audioSpot)
  const intro = experience?.intro || ''
  const script = experience?.script || experience?.story || experience?.tts_script || ''
  const mission = experience?.mission || ''
  const question = experience?.question || ''
  const guideName = character?.name || 'OdiTrail'
  const hasAudio = Boolean(spot?.hasAudio || audioSpot || dbAudioUrl)
  const deviceScript = script.trim()
  const previewImages = getPreviewImages({ spot, experience })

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
    enabled: Boolean(previewItem && hasAudio),
    displayTitle: name,
  })

  if (!spot) return null

  function handleSpeak() {
    if (!deviceScript) return
    speakText(deviceScript, {
      rate: experience?.tts_rate,
      pitch: experience?.tts_pitch,
    })
    setSpeaking(true)
  }

  function handleStop() {
    stopSpeaking()
    setSpeaking(false)
  }

  function handleClose() {
    stopSpeaking()
    setSpeaking(false)
    setScriptOpen(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/45 px-0 backdrop-blur-sm lg:px-8 lg:py-8">
      <section className="flex h-full flex-col overflow-hidden bg-gray-50 shadow-2xl lg:mx-auto lg:max-w-4xl lg:rounded-[2rem]">
        <header className="bg-emerald-700 px-5 pb-6 pt-5 text-white lg:px-8 lg:pb-7 lg:pt-7">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-black text-emerald-100">관광지 미리보기</p>
              <h2 className="text-balance-ko mt-2 text-4xl font-black leading-tight lg:text-5xl">
                {name}
              </h2>
              <p className="mt-3 text-sm font-bold text-emerald-50">
                {[regionName, spot.rlteCtgryMclsNm || spot.category || '관광']
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-xl font-light text-white transition-colors hover:bg-white/25"
              aria-label="미리보기 닫기"
            >
              x
            </button>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto px-5 py-5 lg:px-8 lg:py-6">
          <div className="mb-4">
            <CharacterGuide
              character={character}
              message={`${name}을 선택하기 전에 짧은 소개와 ${guideName}의 음성 해설을 먼저 들어볼게요.`}
              mood="guide"
            />
          </div>

          {loading && <LoadingPreview />}

          {!loading && error && (
            <section className="rounded-2xl border border-red-100 bg-red-50 px-5 py-4">
              <p className="text-sm font-bold text-red-500">{error}</p>
            </section>
          )}

          {!loading && !error && (
            <div className="flex flex-col gap-4">
              <PreviewImageSlider
                key={`${rawName}-${previewImages.join('|')}`}
                images={previewImages}
                name={name}
              />
              <IntroCard intro={intro} name={name} />
              <DeviceTtsCard
                guideName={guideName}
                name={name}
                onSpeak={handleSpeak}
                onStop={handleStop}
                onToggleScript={() => setScriptOpen(prev => !prev)}
                pitch={experience?.tts_pitch}
                rate={experience?.tts_rate}
                script={script}
                scriptOpen={scriptOpen}
                speaking={speaking}
              />
              <div className="grid gap-4 lg:grid-cols-2">
                <OfficialAudioCard
                  audioSpot={audioSpot}
                  audioTitle={officialAudio.title}
                  audioUrl={officialAudio.audioUrl || dbAudioUrl}
                  error={officialAudio.error}
                  hasAudio={hasAudio}
                  name={name}
                  playableStories={officialAudio.playableStories}
                />
                <MissionPreviewCard mission={mission} question={question} />
              </div>
            </div>
          )}
        </main>

        <footer className="border-t border-gray-100 bg-white px-5 py-4 lg:px-8">
          <button
            type="button"
            onClick={handleClose}
            className="w-full rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-black text-white transition-colors hover:bg-emerald-700"
          >
            목록에서 선택하기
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

  return (
    <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
      <div className="relative aspect-[16/10] w-full bg-gray-100 sm:aspect-[16/9]">
        <img
          src={activeImage}
          alt={images.length > 1 ? `${name} 미리보기 ${activeIndex + 1}` : `${name} 미리보기`}
          className="h-full w-full object-cover"
        />
        {images.length > 1 && (
          <div className="absolute bottom-3 right-3 rounded-full bg-black/55 px-3 py-1 text-xs font-black text-white">
            {activeIndex + 1} / {images.length}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto px-4 py-3">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`h-14 w-20 shrink-0 overflow-hidden rounded-xl border transition-colors sm:h-16 sm:w-24 ${
                index === activeIndex ? 'border-emerald-600' : 'border-gray-100'
              }`}
              aria-label={`${name} 미리보기 이미지 ${index + 1}`}
            >
              <img src={image} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

function getPreviewImages({ spot, experience }) {
  const detailImages = [
    ...(experience?.detail_image_urls || []),
    ...(spot?.detailImageUrls || []),
    ...(spot?.detail_image_urls || []),
    ...(experience?.detail_images || []).map(image => image?.image_url),
  ]
    .map(value => normalizeImageUrl(value || ''))
    .filter(Boolean)
    .filter((value, index, list) => list.indexOf(value) === index)

  if (detailImages.length > 0) return detailImages

  const fallbackImages = [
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
    .map(value => normalizeImageUrl(value || ''))
    .filter(Boolean)
    .filter((value, index, list) => list.indexOf(value) === index)
}

function IntroCard({ intro, name }) {
  return (
    <section className="rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
      <p className="text-xs font-black text-emerald-700">장소 소개</p>
      <h3 className="mt-1 text-xl font-black text-gray-950">{name}</h3>
      <p className="text-pretty-ko mt-3 text-sm font-semibold leading-relaxed text-gray-700">
        {intro || makeFallbackIntro(name)}
      </p>
    </section>
  )
}

function DeviceTtsCard({
  guideName,
  name,
  onSpeak,
  onStop,
  onToggleScript,
  pitch,
  rate,
  script,
  scriptOpen,
  speaking,
}) {
  return (
    <section className="rounded-3xl border border-emerald-100 bg-emerald-50 px-5 py-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-black text-emerald-700">라온이가 들려주는 이야기</p>
          <h3 className="mt-1 text-lg font-black text-emerald-950">{name} 음성 해설</h3>
        </div>
        {(rate || pitch) && (
          <p className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-700">
            {rate ? `속도 ${rate}` : ''}
            {rate && pitch ? ' · ' : ''}
            {pitch ? `높낮이 ${pitch}` : ''}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onSpeak}
          disabled={!script}
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-40"
        >
          음성으로 듣기
        </button>
        <button
          type="button"
          onClick={onStop}
          className="rounded-xl border border-emerald-100 bg-white px-4 py-2.5 text-sm font-bold text-gray-500"
        >
          정지
        </button>
        <button
          type="button"
          onClick={onToggleScript}
          disabled={!script}
          className="rounded-xl border border-emerald-100 bg-white px-4 py-2.5 text-sm font-bold text-emerald-700 disabled:opacity-40"
        >
          {scriptOpen ? '대본 접기' : '대본 보기'}
        </button>
      </div>

      {speaking && (
        <p className="mt-2 text-xs font-bold text-emerald-700">
          디바이스 음성으로 해설을 읽고 있어요.
        </p>
      )}

      {scriptOpen && (
        <div className="mt-4 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-black text-white">
            {guideName.slice(0, 1)}
          </div>
          <div className="rounded-2xl rounded-tl-sm border border-emerald-100 bg-white px-4 py-3">
            <p className="whitespace-pre-line text-pretty-ko text-sm font-semibold leading-relaxed text-gray-700">
              {script}
            </p>
          </div>
        </div>
      )}
    </section>
  )
}

function OfficialAudioCard({
  audioSpot,
  audioTitle,
  audioUrl,
  error,
  hasAudio,
  name,
  playableStories = [],
}) {
  const stories = playableStories.filter(story => getAudioUrl(story))
  const title = audioTitle || audioSpot?.title || (hasAudio ? `${name} 공식 관광 해설` : '공식 오디오 준비 중')

  return (
    <section className="rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
      <p className="text-xs font-black text-emerald-700">공식 오디오</p>
      <h3 className="mt-1 text-lg font-black text-gray-950">{title}</h3>
      {audioSpot?.tid && audioSpot?.tlid && (
        <p className="mt-1 text-xs font-bold text-gray-400">
          tid {audioSpot.tid} · tlid {audioSpot.tlid}
        </p>
      )}

      {stories.length > 0 ? (
        <div className="mt-4 flex flex-col gap-3">
          {stories.map((story, index) => (
            <div key={getStoryKey(story, index)} className="rounded-2xl bg-gray-50 px-4 py-3">
              <p className="mb-2 text-sm font-black text-gray-800">
                {story.audioTitle || story.title || `${name} 공식 오디오 ${index + 1}`}
              </p>
              <audio controls preload="none" src={getAudioUrl(story)} className="w-full" />
            </div>
          ))}
        </div>
      ) : audioUrl ? (
        <audio controls preload="none" src={audioUrl} className="mt-4 w-full" />
      ) : (
        <p className="text-pretty-ko mt-3 text-sm font-semibold leading-relaxed text-gray-600">
          {error ||
            (hasAudio
              ? '공식 오디오를 불러오는 중이에요. 잠시 후 다시 확인해보세요.'
              : '이 장소는 아직 공식 오디오가 연결되지 않았어요.')}
        </p>
      )}
    </section>
  )
}

function MissionPreviewCard({ mission, question }) {
  const missionSteps = getMissionSteps(mission)

  return (
    <section className="rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
      <p className="text-xs font-black text-emerald-700">미션과 질문</p>
      <h3 className="mt-1 text-lg font-black text-gray-950">
        {mission || question ? '현장에서 해볼 작은 관찰' : '가볍게 둘러보기'}
      </h3>

      {missionSteps.length > 1 ? (
        <ol className="mt-4 flex flex-col gap-2">
          {missionSteps.map((step, index) => (
            <li key={`${step}-${index}`} className="flex gap-3 rounded-2xl bg-gray-50 px-4 py-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-black text-white">
                {index + 1}
              </span>
              <p className="text-pretty-ko text-sm font-semibold leading-relaxed text-gray-700">
                {step}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-pretty-ko mt-3 text-sm font-semibold leading-relaxed text-gray-600">
          {missionSteps[0] ||
            '장소의 입구, 가장 오래되어 보이는 부분, 사람들이 오래 머무는 지점을 천천히 살펴보세요.'}
        </p>
      )}

      {question && (
        <div className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3">
          <p className="text-xs font-black text-emerald-700">마지막 질문</p>
          <p className="text-pretty-ko mt-1 text-sm font-black leading-relaxed text-gray-800">
            {question}
          </p>
        </div>
      )}
    </section>
  )
}

function LoadingPreview() {
  return (
    <div className="flex flex-col gap-4">
      {[0, 1, 2].map(index => (
        <section key={index} className="rounded-3xl border border-gray-100 bg-white px-5 py-5 shadow-sm">
          <div className="h-3 w-24 rounded-full bg-gray-100" />
          <div className="mt-4 h-5 w-1/2 rounded-full bg-gray-100" />
          <div className="mt-4 h-3 w-full rounded-full bg-gray-100" />
          <div className="mt-2 h-3 w-4/5 rounded-full bg-gray-100" />
        </section>
      ))}
    </div>
  )
}

function makeFallbackIntro(name) {
  return `${name}을 중심으로 오늘의 여행 동선이 이어갈 수 있어요. 선택하면 낮과 저녁을 바탕으로 둘러보기 좋은 코스를 만들어드려요.`
}

function getMissionSteps(value = '') {
  const text = String(value).replace(/\s+/g, ' ').trim()
  if (!text) return []

  const numberedSteps = [...text.matchAll(/(?:^|\s)(\d+)\.\s*(.*?)(?=\s\d+\.|$)/g)]
    .map(match => match[2].trim())
    .filter(Boolean)

  if (numberedSteps.length > 1) return numberedSteps

  return text
    .split(/\n+/)
    .map(step => step.trim())
    .filter(Boolean)
}

function getStoryKey(story, index) {
  return story.stlid || story.audioTitle || story.title || getAudioUrl(story) || index
}
