import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSpotList } from '../api/tourApi'
import { getExperienceContentsByRegionFromDB } from '../utils/experience'
import { formatDateYmd, getCongestionColor, getCongestionLabel } from '../utils/congestion'
import { readSession, writeSession } from '../utils/session'

function getCalendar(items, spotName) {
  if (!spotName) return []

  return items
    .filter(item => item.tAtsNm === spotName)
    .sort((a, b) => a.baseYmd.localeCompare(b.baseYmd))
}

export default function SpotSelect() {
  const navigate = useNavigate()
  const [region] = useState(() => readSession('selectedRegion'))
  const [apiItems, setApiItems] = useState([])
  const [contents, setContents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [selectedContent, setSelectedContent] = useState(null)
  const [matchedApiSpot, setMatchedApiSpot] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)

  const loadRegion = useCallback(async () => {
    try {
      const dbContents = await getExperienceContentsByRegionFromDB(region.name)
      setContents(dbContents)

      try {
        const currentItems = await getSpotList({ areaCd: region.areaCd, signguCd: region.signguCd })
        setApiItems(currentItems)
      } catch {
        setApiItems([])
        setNotice({
          title: '혼잡도 정보를 불러오지 못했습니다.',
          body: '체험 콘텐츠 선택 후 날짜 추천 없이 코스를 생성할 수 있습니다.',
        })
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [region])

  useEffect(() => {
    if (!region) {
      navigate('/region-select')
      return
    }

    const timer = setTimeout(loadRegion, 0)
    return () => clearTimeout(timer)
  }, [loadRegion, navigate, region])

  function handleSpotSelect(content) {
    const apiSpot = findMatchingApiSpot(apiItems, content.title)
    setSelectedContent(content)
    setMatchedApiSpot(apiSpot)
    setSelectedDate(null)

    if (!apiSpot) {
      setNotice({
        title: '공공데이터 관광지 정보와 정확히 연결되지 않았습니다.',
        body: '선택한 체험 관광지를 기준으로 코스를 생성하되, 날짜 혼잡도 추천은 생략합니다.',
      })
    } else {
      setNotice(null)
    }
  }

  function handleConfirm() {
    writeSession('selectedSpot', {
      name: selectedContent.title,
      area: region.name,
      areaCd: region.areaCd,
      signguCd: region.signguCd,
      hasExperience: true,
      experienceRegion: selectedContent.region,
      tags: selectedContent.tags,
    })
    writeSession('selectedDate', selectedDate)
    navigate('/result')
  }

  const calendar = matchedApiSpot ? getCalendar(apiItems, matchedApiSpot.tAtsNm) : []
  const bestDate = calendar.length > 0
    ? calendar.reduce((best, item) => (best.cnctrRate < item.cnctrRate ? best : item))
    : null

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-400">체험 콘텐츠를 불러오는 중...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen px-5">
        <p className="text-red-400 text-center">{error}</p>
      </div>
    )
  }

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <button onClick={() => navigate('/region-select')} className="text-emerald-300 text-sm mb-2">
          뒤로
        </button>
        <h1 className="text-2xl font-bold">{region?.name}</h1>
        <p className="text-emerald-200 text-sm mt-1">체험형 오디오 콘텐츠가 준비된 관광지를 선택하세요.</p>
      </div>

      <div className="px-5 mt-5">
        {notice && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 mb-4">
            <p className="text-sm font-semibold text-amber-800">{notice.title}</p>
            <p className="text-xs text-amber-700 mt-1">{notice.body}</p>
          </div>
        )}

        {!selectedContent && (
          <div className="flex flex-col gap-3">
            {contents.length === 0 && (
              <div className="bg-gray-50 border border-gray-100 rounded-2xl px-5 py-6 text-center">
                <p className="text-gray-600 font-semibold">현재 이 지역에 준비된 체험 콘텐츠가 없습니다.</p>
                <p className="text-gray-400 text-sm mt-1">다른 지역을 선택해보세요.</p>
              </div>
            )}

            {contents.map(content => (
              <button
                key={`${content.region}-${content.title}`}
                onClick={() => handleSpotSelect(content)}
                className="flex items-center justify-between bg-white border border-gray-200 rounded-2xl px-5 py-4 shadow-sm active:bg-emerald-50 transition-colors"
              >
                <div className="text-left">
                  <p className="font-semibold text-gray-800">{content.title}</p>
                  <span className="inline-flex mt-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600">
                    체험 콘텐츠 있음
                  </span>
                </div>
                <span className="text-gray-300 text-xl">›</span>
              </button>
            ))}
          </div>
        )}

        {selectedContent && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-gray-400">선택 관광지</p>
                <h2 className="font-bold text-gray-800">{selectedContent.title}</h2>
              </div>
              <button
                onClick={() => {
                  setSelectedContent(null)
                  setMatchedApiSpot(null)
                  setSelectedDate(null)
                }}
                className="text-sm text-gray-400"
              >
                다른 관광지 선택
              </button>
            </div>

            {bestDate && (
              <button
                className="w-full text-left bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4 mb-4"
                onClick={() => setSelectedDate(bestDate)}
              >
                <p className="text-xs text-emerald-600 font-semibold mb-1">최적 방문일 추천</p>
                <p className="text-lg font-bold text-emerald-800">{formatDateYmd(bestDate.baseYmd)}</p>
                <p className="text-sm text-emerald-600">
                  혼잡도 {bestDate.cnctrRate}%로 가장 여유로운 날이에요.
                </p>
              </button>
            )}

            {calendar.length > 0 ? (
              <>
                <h3 className="text-sm font-semibold text-gray-500 mb-3">직접 날짜 선택</h3>
                <div className="grid grid-cols-3 gap-2 mb-5">
                  {calendar.map(item => (
                    <button
                      key={item.baseYmd}
                      onClick={() => setSelectedDate(item)}
                      className={`rounded-xl p-3 text-center transition-all ${getCongestionColor(item.cnctrRate)} ${
                        selectedDate?.baseYmd === item.baseYmd ? 'ring-2 ring-offset-1 ring-emerald-700' : ''
                      }`}
                    >
                      <p className="text-xs opacity-80">{item.baseYmd.slice(4, 6)}/{item.baseYmd.slice(6, 8)}</p>
                      <p className="text-sm font-bold mt-1">{getCongestionLabel(item.cnctrRate)}</p>
                      <p className="text-xs opacity-80">{item.cnctrRate}%</p>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 mb-5">
                <p className="text-sm text-gray-600 font-semibold">날짜 혼잡도 없이 코스를 생성합니다.</p>
                <p className="text-xs text-gray-400 mt-1">선택한 체험 관광지를 중심으로 인근 코스를 추천해요.</p>
              </div>
            )}

            <button
              onClick={handleConfirm}
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-base"
            >
              {selectedDate ? `${formatDateYmd(selectedDate.baseYmd)} 체험형 코스 생성` : '체험형 코스 생성'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function findMatchingApiSpot(items, title) {
  const keyword = title?.trim()
  if (!keyword) return null

  return items.find(item => item.tAtsNm === keyword) ||
    items.find(item => item.tAtsNm?.includes(keyword) || keyword.includes(item.tAtsNm))
}
