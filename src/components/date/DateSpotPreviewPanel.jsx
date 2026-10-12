import { useState } from 'react'
import { formatCongestionRate, getCongestionColor, getCongestionLabel } from '../../utils/congestion'
import { normalizeImageUrl } from '../../utils/audioUrl'
import { getImageCreditLabel, makeImageAttributionItems, makeUncreditedImageItem } from '../../utils/imageAttribution'
import { getCourseItemImage, getTripFallbackImage } from '../../utils/tripImages'

export default function DateSpotPreviewPanel({ onClose, spot }) {
  if (!spot) return null

  const content = spot.experienceContent || {}
  const title = spot.tAtsNm || spot.name || content.title || '추천 관광지'
  const description = content.intro || content.story || content.script || `${title}을 중심으로 선택한 날짜에 걷기 좋은 코스를 준비할게요.`
  const address = content.detailed_address || spot.detailed_address || spot.address || ''
  const images = getPreviewImageItems(spot)

  return (
    <div className="fixed inset-0 z-[70] flex items-end bg-slate-950/45 px-0 backdrop-blur-sm sm:items-center sm:px-5">
      <section className="max-h-[92dvh] w-full overflow-hidden rounded-t-[28px] bg-[#fffaf2] shadow-2xl sm:mx-auto sm:max-w-xl sm:rounded-[28px]">
        <div className="relative">
          <DatePreviewImageSlider images={images} title={title} />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-2xl font-light leading-none text-white backdrop-blur transition-colors hover:bg-black/60"
            aria-label="미리보기 닫기"
          >
            x
          </button>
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
            {splitDescriptionLines(description).map((line, index) => (
              <span key={`${line}-${index}`} className="block">
                {line}
              </span>
            ))}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <InfoPill label="혼잡도" value={getCongestionLabel(spot.cnctrRate)} />
            {content.category && <InfoPill label="분류" value={content.category} />}
            {address && <InfoPill label="주소" value={address} className="col-span-2" />}
          </div>
        </div>
      </section>
    </div>
  )
}

function DatePreviewImageSlider({ images = [], title }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const activeImage = images[Math.min(activeIndex, images.length - 1)] || images[0]
  const creditLabel = getImageCreditLabel(activeImage)

  if (!activeImage) return null

  return (
    <div className="bg-[#fffaf2]">
      <div className="relative aspect-[16/9] bg-[#ece6da]">
        <img
          src={activeImage.url}
          alt={images.length > 1 ? `${title} 미리보기 ${activeIndex + 1}` : `${title} 미리보기`}
          className="h-full w-full object-cover"
        />
        {images.length > 1 && (
          <div className="absolute bottom-4 right-4 rounded-full bg-black/60 px-3 py-1 text-xs font-black text-white">
            {activeIndex + 1} / {images.length}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto px-5 pb-3 pt-3 sm:px-6">
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`h-14 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-colors ${
                index === activeIndex ? 'border-[#00776d]' : 'border-transparent'
              }`}
              aria-label={`${title} 미리보기 이미지 ${index + 1}`}
            >
              <img src={image.url} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {creditLabel && (
        <div className="px-5 pb-3 sm:px-6">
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
    </div>
  )
}

function InfoPill({ label, value, className = '' }) {
  return (
    <div className={`rounded-2xl border border-[#F4E8D9] bg-white/82 px-4 py-3 ${className}`}>
      <p className="text-[11px] font-black text-[#8a817a]">{label}</p>
      <p className="mt-1 line-clamp-2 text-sm font-black text-[#302B29]">{value}</p>
    </div>
  )
}

function getPreviewImageItems(spot = {}) {
  const content = spot.experienceContent || {}
  const creditedImages = makeImageAttributionItems([
    ...(content.detail_images || []),
    ...(content.tourist_spot_images || []),
    ...(spot.detail_images || []),
    ...(spot.tourist_spot_images || []),
  ])

  if (creditedImages.length > 0) return creditedImages

  const fallbackImages = [
    ...(content.detail_image_urls || []),
    ...(spot.detailImageUrls || []),
    ...(spot.detail_image_urls || []),
    content.hero_url,
    spot.heroUrl,
    spot.hero_url,
    content.thumbnail_url,
    spot.thumbnailUrl,
    spot.thumbnail_url,
    content.image_url,
    spot.imageUrl,
    spot.image_url,
    getCourseItemImage(spot),
    getTripFallbackImage(),
  ]

  return fallbackImages
    .map(value => makeUncreditedImageItem(normalizeImageUrl(value || '')))
    .filter(Boolean)
    .filter((value, index, list) => list.findIndex(item => item.url === value.url) === index)
}

function splitDescriptionLines(description = '') {
  const text = String(description).replace(/\s+/g, ' ').trim()
  return text.match(/[^.!?。]+[.!?。]?/g)?.map(line => line.trim()).filter(Boolean) || []
}
