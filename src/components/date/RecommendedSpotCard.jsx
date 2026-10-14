import { formatCongestionRate, getCongestionColor, getCongestionLabel } from '../../utils/congestion'
import { getCourseItemImage, getTripFallbackImage } from '../../utils/tripImages'

export default function RecommendedSpotCard({ selectedDate, spot, onConfirm }) {
  if (!spot) return null

  const content = spot.experienceContent || {}
  const imageUrl = getCourseItemImage(spot) || getTripFallbackImage()
  const description = content.intro || content.story || `${spot.tAtsNm}을 중심으로 선택한 날짜에 비교적 여유로운 경주 코스를 준비할게요.`
  const tags = normalizeTags(content.tags).slice(0, 3)
  const address = content.detailed_address || spot.detailed_address || spot.address || ''

  return (
    <div>
      <h2 className="mb-3 text-sm font-black text-[#075f5b]">
        {selectedDate} 추천 중심 관광지
      </h2>

      <div className={`ot-panel mb-3 overflow-hidden ${getCongestionColor(spot.cnctrRate)}`}>
        <div className="grid gap-0 md:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
          <div className="relative h-36 bg-[#ece6da] sm:h-44 md:h-auto md:min-h-full">
            <img
              src={imageUrl}
              alt={`${spot.tAtsNm} 사진`}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="p-4 sm:p-5">
            <p className="mb-1 text-xs font-black text-[#075f5b]">{content.category || '추천 관광지'}</p>
            <p className="mb-0.5 text-2xl font-black leading-tight text-[#302B29] sm:text-3xl">{spot.tAtsNm}</p>
            <p className="mb-2 text-xs font-bold text-[#5f5248] sm:text-sm">{spot.regionName}</p>
            <p className="text-pretty-ko line-clamp-3 text-sm font-semibold leading-relaxed text-[#5f5248]">
              {splitDescriptionLines(description).map((line, index) => (
                <span key={`${line}-${index}`} className="block">
                  {line}
                </span>
              ))}
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <InfoPill label="혼잡도" value={`${formatCongestionRate(spot.cnctrRate)} · ${getCongestionLabel(spot.cnctrRate)}`} />
              {address && <InfoPill label="주소" value={address} />}
            </div>

            {tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {tags.map(tag => (
                  <span key={tag} className="rounded-full bg-white/70 px-2.5 py-0.5 text-[11px] font-black text-[#075f5b]">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3">
        <button
          onClick={() => onConfirm(spot)}
          className="ot-btn ot-btn-primary h-14 w-full px-4 py-3"
        >
          이 추천으로 코스 생성
        </button>
      </div>
    </div>
  )
}

function InfoPill({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/60 bg-white/68 px-4 py-2.5">
      <p className="text-[11px] font-black text-[#8a817a]">{label}</p>
      <p className="mt-1 line-clamp-2 text-sm font-black text-[#302B29]">{value}</p>
    </div>
  )
}

function normalizeTags(tags) {
  if (Array.isArray(tags)) return tags.filter(Boolean)
  if (typeof tags === 'string') {
    return tags.split(',').map(tag => tag.trim()).filter(Boolean)
  }

  return []
}

function splitDescriptionLines(description = '') {
  const text = String(description).replace(/\s+/g, ' ').trim()
  return text.match(/[^.!?。]+[.!?。]?/g)?.map(line => line.trim()).filter(Boolean) || []
}
