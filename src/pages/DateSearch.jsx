// 날짜 검색 페이지: 사용자가 여행 날짜를 선택하면 해당 날짜에 혼잡도가 낮고 오디오 해설이 있는 관광지를 추천하는 화면
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSpotList } from '../api/tourApi'
import CandidateSpotSection from '../components/date/CandidateSpotSection'
import DateSearchForm from '../components/date/DateSearchForm'
import RecommendedSpotSection from '../components/date/RecommendedSpotSection'
import { FEATURED_REGIONS } from '../data/regions'
import { createAnchorPayload } from '../utils/audioCourse'
import { toInputDate } from '../utils/congestion'
import { withAudioMeta } from '../api/audioSpots'
import { useTripStore } from '../stores/tripStore'
import { getErrorMessage, withFallback } from '../utils/errors'

export default function DateSearch() {
  const navigate = useNavigate()
  const [selectedDate, setSelectedDate] = useState('')  // 사용자가 선택한 날짜
  const [ranking, setRanking] = useState([])  // 추천 결과 목록
  const [loading, setLoading] = useState(false) // API 호출 및 처리 중 상태
  const [error, setError] = useState(null)
  const [recommended, setRecommended] = useState(null)
  const [showList, setShowList] = useState(false)
  const [progress, setProgress] = useState(0)
  const setSelectedSpot = useTripStore(state => state.setSelectedSpot)
  const setSelectedDateState = useTripStore(state => state.setSelectedDate)

  const today = toInputDate()
  const max = new Date()
  max.setDate(max.getDate() + 29)
  const maxDate = toInputDate(max)

  // 사용자가 날짜를 선택하고 "오디오 중심 코스 추천" 버튼을 눌렀을 때 API를 호출하여 추천 결과를 가져옴.
  async function handleSearch() {
    if (!selectedDate) return

    setLoading(true)
    setError(null)
    setRanking([])
    setRecommended(null)
    setShowList(false)
    setProgress(0)

    try {
      const dateYmd = selectedDate.replace(/-/g, '')
      const results = []

      await Promise.all(
        // FEATURED_REGIONS의 각 지역에 대해 API 호출 병렬 수행
        FEATURED_REGIONS.map(async region => {
          await withFallback(async () => {
            const data = await getSpotList({
              areaCd: region.areaCd,
              signguCd: region.signguCd,
            })
            data
              .filter(item => item.baseYmd === dateYmd) // 선택한 날짜에 해당하는 데이터만 필터링
              .map(item => withAudioMeta({
                ...item,
                regionName: region.name,
                areaCd: region.areaCd,
                signguCd: region.signguCd,
              }))
              .forEach(item => results.push(item))
          }, [], `날짜 추천 지역 조회 실패: ${region.name}`)
          setProgress(prev => prev + 1)
        })
      )

      const sorted = results
        .filter(spot => spot.hasAudio)
        .sort((a, b) => a.cnctrRate - b.cnctrRate)  // 혼잡도 낮은 순으로 정렬
        .slice(0, 20)

      setRanking(sorted)
      setRecommended(sorted[0] || null) // 가장 혼잡도 낮은 관광지를 기본 추천으로 설정
      if (sorted.length === 0) {
        setError('선택한 날짜에 오디오 해설 중심 코스로 추천할 관광지를 찾지 못했습니다.')
      }
    } catch (e) {
      setError(getErrorMessage(e, '날짜 추천을 불러오지 못했습니다.'))
    } finally {
      setLoading(false)
    }
  }

  // 사용자가 추천된 관광지 또는 목록에서 관광지를 선택했을 때 세션에 저장하고 결과 페이지로 이동
  function handleConfirm(recommendedSpot) {
    setSelectedSpot(createAnchorPayload(recommendedSpot, recommendedSpot.regionName))  // 결과 페이지에서 선택한 관광지 정보를 보여주기 위해 저장
    setSelectedDateState(recommendedSpot)  // 결과 페이지에서 날짜별 혼잡도 그래프를 보여주기 위해 선택한 날짜 정보도 저장
    navigate('/result')
  }

  // 추천된 관광지 외에 다른 후보 중에서 랜덤으로 하나를 추천
  function handleRandom() {
    if (ranking.length === 0) return
    const randomIdx = Math.floor(Math.random() * Math.min(ranking.length, 10))
    setRecommended(ranking[randomIdx])
    setShowList(false)
  }

  return (
    <div className="min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-7xl lg:px-8 lg:py-8 lg:pb-12">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6 lg:rounded-[32px] lg:px-10 lg:pb-10 lg:pt-12 lg:shadow-sm">
        <button onClick={() => navigate('/')} className="text-emerald-300 text-sm mb-2">
          뒤로
        </button>
        <h1 className="text-2xl font-bold">날짜로 찾기</h1>
        <p className="text-emerald-200 text-sm mt-1">
          혼잡도가 낮고 오디오 해설이 있는 관광지를 중심으로 추천합니다.
        </p>
      </div>

      <div className="mt-5 px-5 lg:px-0">
        <DateSearchForm
          selectedDate={selectedDate}
          minDate={today}
          maxDate={maxDate}
          loading={loading}
          progress={progress}
          total={FEATURED_REGIONS.length}
          onDateChange={setSelectedDate}
          onSearch={handleSearch}
        />

        {error && <p className="text-red-400 text-center mb-4">{error}</p>}

        {recommended && !showList && (
          <RecommendedSpotSection
            selectedDate={selectedDate}
            recommended={recommended}
            ranking={ranking}
            onConfirm={handleConfirm}
            onRandom={handleRandom}
            onShowList={() => setShowList(true)}
          />
        )}

        {showList && (
          <CandidateSpotSection
            ranking={ranking}
            onSelect={handleConfirm}
            onBack={() => setShowList(false)}
          />
        )}
      </div>
    </div>
  )
}
