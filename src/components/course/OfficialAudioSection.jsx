import OfficialScriptToggle from '../OfficialScriptToggle'
import { getAudioUrl } from '../../utils/audioUrl'

export default function OfficialAudioSection({
  character,
  error,
  imageUrl,
  title,
  displayTitle,
  playableStories = [],
  audioUrl,
  fallbackScript,
  sectionNumber = 2,
}) {
  const guideName = character?.name || 'OdiTrail'

  if (!audioUrl && !error) return null

  if (!audioUrl && error) {
    return (
      <section className="mb-4 rounded-2xl border border-[#F4E8D9] bg-white/88 px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
        <p className="mb-1 text-xs font-black text-[#075f5b]">{sectionNumber}. 공식 오디오</p>
        <p className="text-sm font-black text-[#302B29]">{guideName}이 찾아둔 공식 오디오</p>
        <p className="mt-1 text-xs font-semibold text-[#6f6259]">{error}</p>
      </section>
    )
  }

  return (
    <section className="mb-4 rounded-2xl border border-[#F4E8D9] bg-white/88 px-5 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]">
      {imageUrl && (
        <img
          src={imageUrl}
          alt={title}
          className="mb-4 h-44 w-full rounded-xl bg-[#eef6f1] object-cover"
        />
      )}
      <p className="mb-1 text-xs font-black text-[#075f5b]">{sectionNumber}. 공식 오디오</p>
      <p className="text-sm font-black text-[#302B29]">공식 오디오 가이드</p>
      {title && title !== displayTitle && (
        <p className="text-xs text-gray-400 mt-1">{title}</p>
      )}
      <p className="text-xs text-gray-500 mt-1 mb-3">
        {guideName}과 함께 들으며 장소를 이해할 수 있는 공식 관광 해설입니다.
      </p>
      {playableStories.length > 0 ? (
        <div className="flex flex-col gap-3">
          {playableStories.map((story, idx) => (
            <div key={getStoryIdentity(story) || `${getAudioUrl(story)}-${idx}`}>
              <p className="text-xs font-semibold text-gray-500 mb-1">
                {getStoryTitle(story, idx)}
              </p>
              <audio controls preload="none" src={getAudioUrl(story)} className="w-full" />
              <OfficialScriptToggle script={story.script} />
            </div>
          ))}
        </div>
      ) : (
        <>
          <audio controls preload="none" src={audioUrl} className="w-full" />
          <OfficialScriptToggle script={fallbackScript} />
        </>
      )}
      <p className="text-xs text-gray-400 mt-2">
        재생 가능한 공식 오디오 {playableStories.length || 1}개를 표시합니다.
      </p>
    </section>
  )
}

function getStoryIdentity(story) {
  if (!story) return ''
  return story.stlid || story.tlid || story.tid || story.title || story.name || getAudioUrl(story)
}

function getStoryTitle(story, index) {
  return story?.audioTitle || story?.title || story?.name || `공식 오디오 ${index + 1}`
}
