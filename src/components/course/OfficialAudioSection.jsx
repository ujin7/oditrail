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
}) {
  const guideName = character?.name || 'OdiTrail'

  if (!audioUrl && !error) return null

  if (!audioUrl && error) {
    return (
      <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
        <p className="text-sm font-bold text-gray-800">{guideName}이 찾아둔 공식 오디오</p>
        <p className="text-xs text-gray-500 mt-1">{error}</p>
      </section>
    )
  }

  return (
    <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
      {imageUrl && (
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-44 object-cover rounded-xl mb-4 bg-gray-100"
        />
      )}
      <p className="text-xs text-emerald-600 font-bold mb-1">1. {guideName}이 골라준 공식 오디오</p>
      <p className="text-sm font-bold text-gray-800">공식 오디오 가이드</p>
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
