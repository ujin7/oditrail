import { useEffect, useMemo, useRef, useState } from 'react'
import { getMappableCourseSpots } from '../utils/courseMap'
import { loadKakaoMapSdk } from '../utils/kakaoMap'
import { logger } from '../utils/logger'

export default function CourseMap({ course = [], currentIndex = null, title = '코스 지도' }) {
  const containerRef = useRef(null)
  const [error, setError] = useState('')
  const [fallbackUrl, setFallbackUrl] = useState('')
  const spots = useMemo(() => getMappableCourseSpots(course), [course])

  useEffect(() => {
    let cancelled = false

    async function renderMap() {
      setError('')
      setFallbackUrl(makeKakaoMapSearchUrl(getCurrentMapSpot(spots, currentIndex) || spots[0]))

      if (!containerRef.current || spots.length === 0) return

      try {
        const kakao = await loadKakaoMapSdk()
        if (cancelled || !containerRef.current) return

        const centerSpot = getCurrentMapSpot(spots, currentIndex) || spots[0]
        const center = new kakao.maps.LatLng(centerSpot.lat, centerSpot.lng)
        const map = new kakao.maps.Map(containerRef.current, {
          center,
          level: spots.length > 1 ? 6 : 4,
        })
        const bounds = new kakao.maps.LatLngBounds()
        const linePath = []

        spots.forEach(spot => {
          const position = new kakao.maps.LatLng(spot.lat, spot.lng)
          const isCurrent = currentIndex !== null && spot.index === currentIndex

          bounds.extend(position)
          linePath.push(position)

          const marker = new kakao.maps.Marker({
            map,
            position,
            title: spot.name,
            zIndex: isCurrent ? 20 : 10,
          })

          const overlay = new kakao.maps.CustomOverlay({
            map,
            position,
            yAnchor: 1.65,
            zIndex: isCurrent ? 30 : 15,
            content: makeMarkerLabel(spot, isCurrent),
          })

          marker.setMap(map)
          overlay.setMap(map)
        })

        if (linePath.length > 1) {
          new kakao.maps.Polyline({
            map,
            path: linePath,
            strokeWeight: 4,
            strokeColor: '#059669',
            strokeOpacity: 0.85,
            strokeStyle: 'solid',
          })

          map.setBounds(bounds, 40, 40, 40, 40)
        }

        if (currentIndex !== null && centerSpot) {
          map.panTo(center)
        }

        window.setTimeout(() => map.relayout(), 0)
      } catch (mapError) {
        logger.debug('Kakao map render failed:', mapError)
        if (!cancelled) {
          const errorMessage = getMapErrorMessage(mapError)
          setError(errorMessage)
          // 개발 환경에서는 맵 대신 간단한 정보 표시
          if (import.meta.env.DEV && errorMessage.includes('Kakao')) {
            logger.info('카카오 맵 로딩 실패 - 개발 환경에서는 텍스트로 대체 표시')
          }
        }
      }
    }

    renderMap()

    return () => {
      cancelled = true
    }
  }, [currentIndex, spots])

  if (spots.length === 0) {
    return (
      <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-5">
        <p className="text-sm font-bold text-gray-800">{title}</p>
        <p className="text-xs text-gray-400 mt-1">좌표가 있는 코스 장소가 아직 없습니다.</p>
      </section>
    )
  }

  return (
    <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-sm font-bold text-gray-800">{title}</p>
          <p className="text-xs text-gray-400 mt-0.5">마커 번호는 코스 방문 순서입니다.</p>
        </div>
        <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full font-semibold">
          {spots.length}곳
        </span>
      </div>

      {error && import.meta.env.DEV ? (
        // 개발 환경에서는 맵 대신 코스 정보를 텍스트로 표시
        <div className="w-full h-64 rounded-xl bg-gray-50 border-2 border-dashed border-gray-200 flex flex-col items-center justify-center p-4">
          <div className="text-center">
            <p className="text-sm font-semibold text-gray-600 mb-2">🗺️ 카카오맵 미연동</p>
            <p className="text-xs text-gray-400 mb-4">개발 환경에서는 지도 대신 코스 정보를 표시합니다.</p>
            <div className="text-left space-y-2 max-h-32 overflow-y-auto">
              {spots.map((spot, index) => (
                <div key={spot.index} className={`flex items-center gap-2 text-xs ${currentIndex === spot.index ? 'text-emerald-600 font-semibold' : 'text-gray-600'}`}>
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold ${currentIndex === spot.index ? 'bg-emerald-600' : 'bg-gray-400'}`}>
                    {spot.order}
                  </span>
                  <span>{spot.name}</span>
                  {spot.lat && spot.lng && (
                    <span className="text-gray-400">({spot.lat.toFixed(4)}, {spot.lng.toFixed(4)})</span>
                  )}
                </div>
              ))}
            </div>
            {fallbackUrl && (
              <a
                href={fallbackUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold mt-3 hover:text-emerald-700"
              >
                카카오맵에서 열기 →
              </a>
            )}
          </div>
        </div>
      ) : (
        <>
          <div ref={containerRef} className="w-full h-64 rounded-xl bg-gray-100 overflow-hidden" />
          {error && (
            <div className="mt-2">
              <p className="text-xs text-red-400">{error}</p>
              <p className="text-xs text-gray-400 mt-1">
                카카오 개발자 Web 플랫폼에 현재 주소 {getCurrentOrigin()} 를 등록해야 합니다.
              </p>
              {fallbackUrl && (
                <a
                  href={fallbackUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex text-xs text-emerald-600 font-semibold mt-1"
                >
                  카카오맵에서 장소 열기
                </a>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}

function getCurrentMapSpot(spots, currentIndex) {
  if (currentIndex === null || currentIndex === undefined) return null
  return spots.find(spot => spot.index === currentIndex) || null
}

function makeMarkerLabel(spot, isCurrent) {
  const bg = isCurrent ? '#059669' : '#111827'
  const scale = isCurrent ? 'scale(1.08)' : 'scale(1)'

  return `
    <div style="
      min-width: 28px;
      height: 28px;
      padding: 0 8px;
      border-radius: 999px;
      background: ${bg};
      color: white;
      font-size: 12px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.22);
      transform: ${scale};
    ">
      ${spot.order}
    </div>
  `
}

function makeKakaoMapSearchUrl(spot) {
  if (!spot?.name) return ''
  return `https://map.kakao.com/link/search/${encodeURIComponent(spot.name)}`
}

function getMapErrorMessage(error) {
  const message = error?.message || ''

  if (message.includes('key is missing')) {
    return '카카오 JavaScript 키가 설정되지 않았습니다. 개발 서버를 재시작해보세요.'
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
