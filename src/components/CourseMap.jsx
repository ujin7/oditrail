import { useEffect, useMemo, useRef, useState } from 'react'
import { isMealItem, isRestItem } from '../utils/course'
import { getMappableCourseSpots } from '../utils/courseMap'
import { loadKakaoMapSdk } from '../utils/kakaoMap'
import { logger } from '../utils/logger'

const MARKER_STYLES = {
  tour: { label: '관광지', color: '#059669' },
  meal: { label: '식사', color: '#f97316' },
  rest: { label: '휴식', color: '#0284c7' },
  auxiliary: { label: '선택 장소', color: '#d97706' },
  schedule: { label: '일정', color: '#6b7280' },
}

const VARIANT_STYLES = {
  mini: {
    section: 'rounded-2xl border border-[#F4E8D9] bg-white/88 px-4 py-4 shadow-[0_10px_22px_rgba(48,43,41,0.06)]',
    map: 'h-32 sm:h-36 lg:h-40',
    title: 'text-sm',
    subtitle: 'text-xs',
  },
  summary: {
    section: 'rounded-[28px] border border-[#F4E8D9] bg-white/88 px-5 py-5 shadow-[0_10px_22px_rgba(48,43,41,0.06)]',
    map: 'h-44 sm:h-52 lg:h-64',
    title: 'text-base',
    subtitle: 'text-sm',
  },
  expanded: {
    section: 'rounded-[28px] border border-[#F4E8D9] bg-white/88 px-5 py-5 shadow-[0_10px_22px_rgba(48,43,41,0.06)]',
    map: 'h-80 sm:h-96 lg:h-[420px]',
    title: 'text-lg',
    subtitle: 'text-sm',
  },
}

export default function CourseMap({
  course = [],
  currentIndex = null,
  title = '코스 지도',
  variant = 'expanded',
  showLegend,
  showOpenMapButton,
  showSpotSummary = true,
  onExpand,
  className = '',
  mobileFlat = false,
}) {
  const containerRef = useRef(null)
  const [error, setError] = useState('')
  const [fallbackUrl, setFallbackUrl] = useState('')
  const spots = useMemo(() => getMappableCourseSpots(course), [course])
  const currentSpot = getCurrentMapSpot(spots, currentIndex) || spots[0]
  const nextSpot = getNextMapSpot(spots, currentIndex)
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.expanded
  const shouldShowLegend = showLegend ?? variant === 'expanded'
  const shouldShowOpenMapButton = showOpenMapButton ?? variant !== 'expanded'
  const sectionClassName = `${styles.section} ${
    mobileFlat
      ? 'max-lg:mb-5 max-lg:border-x-0 max-lg:border-b max-lg:border-t-0 max-lg:border-[#d8d0c8] max-lg:bg-transparent max-lg:px-0 max-lg:pb-5 max-lg:pt-0 max-lg:shadow-none'
      : ''
  } ${className}`

  useEffect(() => {
    let cancelled = false
    const mapResources = []

    async function renderMap() {
      setError('')
      setFallbackUrl(makeKakaoMapSearchUrl(currentSpot))

      if (!containerRef.current || spots.length === 0) return
      containerRef.current.innerHTML = ''

      try {
        const kakao = await loadKakaoMapSdk()
        if (cancelled || !containerRef.current) return

        containerRef.current.innerHTML = ''
        const center = new kakao.maps.LatLng(currentSpot.lat, currentSpot.lng)
        const map = new kakao.maps.Map(containerRef.current, {
          center,
          level: getMapLevel(variant, spots.length),
        })
        const bounds = new kakao.maps.LatLngBounds()
        const linePath = []

        spots.forEach(spot => {
          const position = new kakao.maps.LatLng(spot.lat, spot.lng)
          const isCurrent = currentIndex !== null && spot.index === currentIndex
          const markerAnchor = getMarkerAnchor(spot, spots)

          bounds.extend(position)
          linePath.push(position)

          const overlay = new kakao.maps.CustomOverlay({
            map,
            position,
            xAnchor: markerAnchor.x,
            yAnchor: markerAnchor.y,
            zIndex: isCurrent ? 30 : 15 + spot.order,
            content: makeMarkerLabel(spot, isCurrent, variant),
          })

          overlay.setMap(map)
          mapResources.push(overlay)
        })

        if (linePath.length > 1) {
          const polyline = new kakao.maps.Polyline({
            map,
            path: linePath,
            strokeWeight: variant === 'mini' ? 2 : 3,
            strokeColor: '#64748b',
            strokeOpacity: variant === 'mini' ? 0.45 : 0.55,
            strokeStyle: 'shortdash',
          })
          mapResources.push(polyline)

          map.setBounds(bounds, 32, 32, 32, 32)
        }

        if (currentIndex !== null && currentSpot) {
          map.panTo(center)
        }

        window.setTimeout(() => map.relayout(), 0)
      } catch (mapError) {
        logger.debug('Kakao map render failed:', mapError)
        if (!cancelled) setError(getMapErrorMessage(mapError))
      }
    }

    renderMap()

    return () => {
      cancelled = true
      mapResources.forEach(resource => resource.setMap?.(null))
      if (containerRef.current) containerRef.current.innerHTML = ''
    }
  }, [currentIndex, currentSpot, spots, variant])

  if (spots.length === 0) {
    return (
      <section className={sectionClassName}>
        <p className={`${styles.title} font-black text-[#302B29]`}>{title}</p>
        <p className="mt-1 text-xs font-semibold text-[#8a817a]">좌표가 있는 코스 장소가 아직 없습니다.</p>
      </section>
    )
  }

  return (
    <section className={sectionClassName}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`${styles.title} font-black text-[#302B29]`}>{title}</p>
          <p className={`${styles.subtitle} mt-1 font-semibold text-[#6f6259]`}>
            {getRouteSubtitle({ variant, currentSpot, nextSpot, spots })}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#eef6f1] px-2.5 py-1 text-xs font-black text-[#075f5b]">
          {spots.length}곳
        </span>
      </div>

      {shouldShowLegend && (
        <div className="mb-3 flex flex-wrap gap-2">
          {Object.entries(MARKER_STYLES)
            .filter(([type]) => type !== 'schedule')
            .map(([type, style]) => (
              <span key={type} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6f6259]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: style.color }} />
                {style.label}
              </span>
            ))}
        </div>
      )}

      <div ref={containerRef} className={`w-full overflow-hidden rounded-2xl bg-[#eef6f1] ${styles.map}`} />

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-black text-[#302B29]">
            코스 시작 · {currentSpot.name}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-[#8a817a]">
            {nextSpot ? `다음 방문지 · ${nextSpot.name}` : '마지막 방문지까지 확인했어요.'}
          </p>
        </div>
        {shouldShowOpenMapButton && (
          <button
            type="button"
            onClick={onExpand}
            className="shrink-0 rounded-full border border-[#cfe3d9] bg-[#eef6f1] px-3 py-2 text-xs font-black text-[#075f5b] transition-colors hover:bg-[#F4E8D9]"
          >
            큰 지도로 보기
          </button>
        )}
      </div>

      {error && (
        <div className="mt-3 rounded-2xl bg-red-50 px-4 py-3">
          <p className="text-xs text-red-500">{error}</p>
          <p className="mt-1 text-xs text-gray-500">
            카카오 개발자 Web 플랫폼에 현재 주소 {getCurrentOrigin()} 를 등록해야 합니다.
          </p>
          {fallbackUrl && (
            <a
              href={fallbackUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex text-xs font-semibold text-emerald-700"
            >
              카카오맵에서 장소 열기
            </a>
          )}
        </div>
      )}
      {showSpotSummary && variant !== 'mini' && (
        <RouteSpotSummary spots={spots} variant={variant} />
      )}
    </section>
  )
}

export function RouteMapPanel({ open, onClose, course = [], currentIndex = null, title = '전체 경로 보기' }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[80] bg-slate-950/40 px-0 py-0 backdrop-blur-sm lg:px-8 lg:py-8">
      <div className="flex h-full w-full items-end justify-center lg:items-center">
        <section className="relative max-h-full w-full overflow-y-auto rounded-t-[2rem] bg-[#FFFAF5] p-4 shadow-2xl lg:max-w-5xl lg:rounded-[2rem] lg:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black text-[#075f5b]">필요할 때만 자세히 보는 지도</p>
              <h2 className="mt-1 text-xl font-black text-[#302B29]">{title}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3f0ec] text-xl font-light text-[#6f6259] transition-colors hover:bg-[#F4E8D9]"
              aria-label="지도 닫기"
            >
              ×
            </button>
          </div>
          <CourseMap
            course={course}
            currentIndex={currentIndex}
            title="오늘의 여행 코스"
            variant="expanded"
            showLegend
            showOpenMapButton={false}
          />
        </section>
      </div>
    </div>
  )
}

function RouteSpotSummary({ spots, variant }) {
  if (spots.length === 0) return null

  return (
    <div className="mt-3 rounded-2xl border border-[#F4E8D9] bg-[#FFFAF5]/80 px-4 py-3">
      <p className="text-xs font-black text-[#6f6259]">
        {variant === 'expanded' ? '지도에 표시된 장소' : '전체 코스 순서'}
      </p>
      <ol className="mt-2 grid gap-2 sm:grid-cols-2">
        {spots.map(spot => (
          <li key={`${spot.index}-${spot.name}`} className="flex items-center gap-2 text-sm">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#075f5b] text-[11px] font-black text-white">
              {spot.order}
            </span>
            <span className="min-w-0 flex-1 truncate font-semibold text-[#3f342c]">{spot.name}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function getCurrentMapSpot(spots, currentIndex) {
  if (currentIndex === null || currentIndex === undefined) return null
  return spots.find(spot => spot.index === currentIndex) || null
}

function getNextMapSpot(spots, currentIndex) {
  if (!spots.length) return null
  if (currentIndex === null || currentIndex === undefined) return spots[1] || null
  return spots.find(spot => spot.index > currentIndex) || null
}

function getRouteSubtitle({ variant, currentSpot, nextSpot, spots }) {
  if (variant === 'summary') return '번호는 방문 순서이고 선은 직선 기준 참고 흐름이에요.'
  if (variant === 'expanded') return '실제 도로 경로가 아닌 방문 순서 참고선으로 표시해요.'
  if (nextSpot) return `${currentSpot.name}에서 ${nextSpot.name} 방향의 참고 흐름이에요.`
  return spots.length > 1 ? '오늘의 마지막 장소를 확인하고 있어요.' : '현재 장소 주변만 가볍게 확인해요.'
}

function getMarkerAnchor(spot, spots) {
  const closeBeforeCount = spots.filter(candidate =>
    candidate.order < spot.order && isCloseMapSpot(candidate, spot)
  ).length

  if (closeBeforeCount === 0) return { x: 0.5, y: 1.2 }

  const anchors = [
    { x: 0.35, y: 1.2 },
    { x: 0.65, y: 1.2 },
    { x: 0.5, y: 1.55 },
    { x: 0.5, y: 0.85 },
  ]

  return anchors[(closeBeforeCount - 1) % anchors.length]
}

function isCloseMapSpot(a, b) {
  return Math.abs(a.lat - b.lat) < 0.00025 && Math.abs(a.lng - b.lng) < 0.00025
}

function getMapLevel(variant, spotCount) {
  if (variant === 'mini') return spotCount > 1 ? 7 : 5
  if (variant === 'summary') return spotCount > 1 ? 6 : 4
  return spotCount > 1 ? 6 : 4
}

function makeMarkerLabel(spot, isCurrent, variant) {
  const type = getMarkerType(spot.item)
  const style = MARKER_STYLES[type] || MARKER_STYLES.tour
  const scale = isCurrent ? 'scale(1.12)' : 'scale(1)'
  const ring = isCurrent ? '0 0 0 4px rgba(255, 255, 255, 0.95), 0 0 0 7px rgba(15, 23, 42, 0.18),' : ''
  const size = variant === 'mini' ? 24 : 30
  const fontSize = variant === 'mini' ? 11 : 12

  return `
    <div style="
      position: relative;
      min-width: ${size}px;
      height: ${size}px;
      padding: 0 8px;
      border-radius: 999px;
      background: ${style.color};
      color: white;
      font-size: ${fontSize}px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: ${ring} 0 6px 16px rgba(15, 23, 42, 0.18);
      transform: ${scale};
      transform-origin: center bottom;
      border: 2px solid rgba(255, 255, 255, 0.92);
    ">
      ${spot.order}
      <span style="
        position: absolute;
        left: 50%;
        bottom: -5px;
        width: 10px;
        height: 10px;
        background: ${style.color};
        border-right: 2px solid rgba(255, 255, 255, 0.92);
        border-bottom: 2px solid rgba(255, 255, 255, 0.92);
        transform: translateX(-50%) rotate(45deg);
      "></span>
    </div>
  `
}

function getMarkerType(item) {
  if (isMealItem(item)) return 'meal'
  if (isRestItem(item)) return 'rest'
  if (item?.rlteCtgryLclsNm === 'auxiliary') return 'auxiliary'
  if (item?.isScheduleSlot) return 'schedule'
  return 'tour'
}

function makeKakaoMapSearchUrl(spot) {
  const query = spot?.searchName || spot?.name
  if (!query) return ''
  return `https://map.kakao.com/link/search/${encodeURIComponent(query)}`
}

function getMapErrorMessage(error) {
  const message = error?.message || ''

  if (message.includes('key is missing')) {
    return '카카오 JavaScript 키가 설정되지 않았습니다. 개발 서버를 다시 시작해보세요.'
  }

  if (message.includes('timeout') || message.includes('Failed to load')) {
    return '카카오맵 SDK를 불러오지 못했습니다. 도메인 등록 또는 네트워크 설정을 확인해주세요.'
  }

  if (message.includes('unavailable')) {
    return '카카오맵 SDK가 초기화되지 않았습니다. JavaScript 키와 Web 플랫폼 도메인을 확인해주세요.'
  }

  return '지도를 불러오지 못했습니다. 카카오 개발자 도메인 설정을 확인해주세요.'
}

function getCurrentOrigin() {
  if (typeof window === 'undefined') return ''
  return window.location.origin
}
