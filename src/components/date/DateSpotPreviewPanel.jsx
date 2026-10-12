import { formatCongestionRate, formatDateYmd, getCongestionColor, getCongestionLabel } from '../../utils/congestion'
import { getCourseItemImage, getTripFallbackImage } from '../../utils/tripImages'

export default function DateSpotPreviewPanel({ onClose, onConfirm, selectedDate, spot }) {
  if (!spot) return null

  const imageUrl = getCourseItemImage(spot) || getTripFallbackImage()
  const content = spot.experienceContent || {}
  const title = spot.tAtsNm || spot.name || content.title || '추천 관광지'
  const description = content.intro || content.story || content.script || `${title}을 중심으로 선택한 날짜에 걷기 좋은 코스를 준비할게요.`
  const address = content.detailed_address || spot.detailed_address || spot.address || ''

  return (
    <div className="fixed inset-0 z-[70] flex items-end bg-slate-950/45 px-0 backdrop-blur-sm sm:items-center sm:px-5">
      <section className="max-h-[92dvh] w-full overflow-hidden rounded-t-[28px] bg-[#fffaf2] shadow-2xl sm:mx-auto sm:max-w-xl sm:rounded-[28px]">
        <div className="relative aspect-[16/9] bg-[#ece6da]">
          <img
            src={imageUrl}
            alt={`${title} 미리보기`}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-2xl font-light leading-none text-white backdrop-blur transition-colors hover:bg-black/60"
            aria-label="미리보기 닫기"
          >
            x
          </button>
          <div className="absolute bottom-4 left-4 rounded-full bg-white/92 px-3 py-1.5 text-xs font-black text-[#075f5b] shadow-sm">
            {formatDateYmd(spot.baseYmd || selectedDate)}
          </div>
        </div>

        <div className="max-h-[calc(92dvh-40vw)] overflow-y-auto px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-5 sm:max-h-[52dvh] sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-black text-[#075f5b]">{spot.regionName || content.region || '경주'}</p>
              <h2 className="mt-1 text-2xl font-black leading-tight text-[#302B29]">{title}</h2>
            </div>
            <span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-black ${getCongestionColor(spot.cnctrRate)}`}>
              {formatCongestionRate(spot.cnctrRate)}
            </span>
          </div>

          <p className="mt-4 text-pretty-ko text-sm font-semibold leading-relaxed text-[#5f5248]">
            {description}
          </p>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <InfoPill label="혼잡도" value={getCongestionLabel(spot.cnctrRate)} />
            {address && <InfoPill label="주소" value={address} />}
            {content.category && <InfoPill label="분류" value={content.category} />}
            {spot.matchSourceName && spot.matchSourceName !== title && (
              <InfoPill label="API 매칭" value={spot.matchSourceName} />
            )}
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-[1fr_1.25fr]">
            <button
              type="button"
              onClick={onClose}
              className="h-14 rounded-2xl border border-[#cfe3d9] bg-white px-5 text-base font-black text-[#075f5b] transition-colors hover:bg-[#eef6f1]"
            >
              다른 관광지 선택
            </button>
            <button
              type="button"
              onClick={() => onConfirm(spot)}
              className="h-14 rounded-2xl bg-[#00776d] px-5 text-base font-black text-white shadow-[0_10px_24px_rgba(0,119,109,0.2)] transition-colors hover:bg-[#075f5b]"
            >
              이 관광지로 코스 생성
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

function InfoPill({ label, value }) {
  return (
    <div className="rounded-2xl border border-[#F4E8D9] bg-white/82 px-4 py-3">
      <p className="text-[11px] font-black text-[#8a817a]">{label}</p>
      <p className="mt-1 line-clamp-2 text-sm font-black text-[#302B29]">{value}</p>
    </div>
  )
}
