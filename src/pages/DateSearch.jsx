import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DateSearchForm from '../components/date/DateSearchForm'
import DateSpotPreviewPanel from '../components/date/DateSpotPreviewPanel'
import { GreenPageHeader } from '../components/layout'
import RecommendedSpotSection from '../components/date/RecommendedSpotSection'
import { FEATURED_REGIONS } from '../data/regions'
import { createSelectedSpotPayload } from '../utils/audioCourse'
import { toInputDate } from '../utils/congestion'
import { useTripStore } from '../stores/tripStore'
import { getDateSearchRecommendations } from '../utils/dateSearchRecommendations'
import { getErrorMessage } from '../utils/errors'

export default function DateSearch() {
  const navigate = useNavigate()
  const [selectedDate, setSelectedDate] = useState('')
  const [ranking, setRanking] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [recommended, setRecommended] = useState(null)
  const [previewSpot, setPreviewSpot] = useState(null)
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
    setPreviewSpot(null)
    setProgress(0)

    try {
      const dateYmd = selectedDate.replace(/-/g, '')
      const { ranking: nextRanking, totalSpots, matchedCount } = await getDateSearchRecommendations({
        dateYmd,
        onProgress: () => setProgress(prev => prev + 1),
      })

      setRanking(nextRanking)
      setRecommended(nextRanking[0] || null)

      if (nextRanking.length === 0) {
        setError(
          totalSpots > 0
            ? `선택한 날짜에 Supabase 관광지 ${totalSpots}곳 중 실제 혼잡도 데이터가 확인된 관광지를 찾지 못했습니다.`
            : '날짜 추천에 사용할 Supabase 관광지 목록을 불러오지 못했습니다.'
        )
      } else if (matchedCount < totalSpots) {
        setError(`Supabase 관광지 ${totalSpots}곳 중 ${matchedCount}곳의 실제 혼잡도 데이터를 확인했습니다.`)
      }
    } catch (e) {
      setError(getErrorMessage(e, '날짜 추천을 불러오지 못했습니다. Supabase 관광지 목록과 혼잡도 API 상태를 확인해주세요.'))
    } finally {
      setLoading(false)
    }
  }

  function handleConfirm(recommendedSpot) {
    setSelectedSpot({
      ...createSelectedSpotPayload(recommendedSpot, recommendedSpot.regionName),
      source: 'date',
    })
    setSelectedDateState(recommendedSpot)
    navigate('/result')
  }

  return (
    <div className="ot-page">
      <GreenPageHeader
        title="날짜로 찾기"
        description="선택한 날짜에 비교적 여유로운 경주 관광지를 추천합니다."
        backLabel="홈으로"
        onBack={() => navigate('/')}
        className="rounded-[28px] lg:rounded-[32px]"
      />

      <div className="ot-container mt-5">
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

        {error && <p className="mb-4 text-center text-sm font-bold text-[#8a817a]">{error}</p>}

        {recommended && (
          <RecommendedSpotSection
            selectedDate={selectedDate}
            recommended={recommended}
            ranking={ranking}
            onConfirm={handleConfirm}
            onPreview={setPreviewSpot}
          />
        )}

        <DateSpotPreviewPanel
          selectedDate={selectedDate}
          spot={previewSpot}
          onClose={() => setPreviewSpot(null)}
          onConfirm={handleConfirm}
        />
      </div>
    </div>
  )
}
