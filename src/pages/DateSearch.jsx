import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSpotList } from '../api/tourApi'
import CandidateSpotSection from '../components/date/CandidateSpotSection'
import DateSearchForm from '../components/date/DateSearchForm'
import { GreenPageHeader } from '../components/layout'
import RecommendedSpotSection from '../components/date/RecommendedSpotSection'
import { FEATURED_REGIONS } from '../data/regions'
import { createAnchorPayload } from '../utils/audioCourse'
import { parseCongestionRate, toInputDate } from '../utils/congestion'
import { withAudioMeta } from '../api/audioSpots'
import { useTripStore } from '../stores/tripStore'
import { getErrorMessage, withFallback } from '../utils/errors'

export default function DateSearch() {
  const navigate = useNavigate()
  const [selectedDate, setSelectedDate] = useState('')
  const [ranking, setRanking] = useState([])
  const [loading, setLoading] = useState(false)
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
        FEATURED_REGIONS.map(async region => {
          await withFallback(async () => {
            const data = await getSpotList({
              areaCd: region.areaCd,
              signguCd: region.signguCd,
            })
            data
              .filter(item => item.baseYmd === dateYmd)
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
        .filter(spot => spot.hasAudio && parseCongestionRate(spot.cnctrRate) !== null)
        .sort((a, b) => parseCongestionRate(a.cnctrRate) - parseCongestionRate(b.cnctrRate))
        .slice(0, 20)

      setRanking(sorted)
      setRecommended(sorted[0] || null)
      if (sorted.length === 0) {
        setError('선택한 날짜에 오디오 해설 중심 코스로 추천할 관광지를 찾지 못했습니다.')
      }
    } catch (e) {
      setError(getErrorMessage(e, '날짜 추천을 불러오지 못했습니다.'))
    } finally {
      setLoading(false)
    }
  }

  function handleConfirm(recommendedSpot) {
    setSelectedSpot(createAnchorPayload(recommendedSpot, recommendedSpot.regionName, null, [], 'date'))
    setSelectedDateState(recommendedSpot)
    navigate('/result')
  }

  function handleRandom() {
    if (ranking.length === 0) return
    const randomIdx = Math.floor(Math.random() * Math.min(ranking.length, 10))
    setRecommended(ranking[randomIdx])
    setShowList(false)
  }

  return (
    <div className="min-h-dvh px-4 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mx-auto lg:max-w-[1440px] lg:px-8 lg:py-8 lg:pb-12">
      <GreenPageHeader
        title="날짜로 찾기"
        description="선택한 날짜에 걷기 좋은 경주 관광지를 추천합니다."
        backLabel="홈으로"
        onBack={() => navigate('/')}
      />

      <div className="mx-auto mt-5 w-full max-w-[1320px] lg:px-0">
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
