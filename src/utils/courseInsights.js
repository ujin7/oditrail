import { findPlayableAudioSpot } from '../api/audioSpots'
import { formatDateYmd } from './congestion'
import { getDisplaySpotName } from './spotName'

export function createCongestionInsight({ date, spot, spotItems }) {
  if (date?.cnctrRate === undefined) return null

  const targetName = date?.tAtsNm || spot?.name
  const displayTargetName = getDisplaySpotName(targetName, spot?.area)
  const rates = spotItems
    .filter(item => item.tAtsNm === targetName)
    .map(item => Number(item.cnctrRate))
    .filter(rate => Number.isFinite(rate))

  if (rates.length === 0) return null

  const averageRate = roundToOneDecimal(rates.reduce((sum, rate) => sum + rate, 0) / rates.length)
  const currentRate = roundToOneDecimal(Number(date.cnctrRate))
  const savedRate = roundToOneDecimal(averageRate - currentRate)

  if (savedRate > 0) {
    return {
      currentRate,
      averageRate,
      savedRate,
      title: `평균 대비 ${savedRate}%p 여유로운 일정이에요`,
      description: `${displayTargetName}의 예측 평균 혼잡도는 ${averageRate}%이고, 선택한 날짜는 ${currentRate}%입니다. 붐빔을 피해서 더 편하게 둘러볼 수 있어요.`,
    }
  }

  if (savedRate === 0) {
    return {
      currentRate,
      averageRate,
      savedRate,
      title: '평균과 비슷한 혼잡도의 일정이에요',
      description: `${displayTargetName}의 예측 평균 혼잡도와 선택한 날짜의 혼잡도가 비슷합니다. 코스는 오디오 해설과 주변 동선을 중심으로 구성했어요.`,
    }
  }

  return {
    currentRate,
    averageRate,
    savedRate,
    title: `평균보다 ${Math.abs(savedRate)}%p 붐빌 수 있어요`,
    description: `${displayTargetName}의 예측 평균 혼잡도는 ${averageRate}%이고, 선택한 날짜는 ${currentRate}%입니다. 오래 머무르기보다 핵심 장소 중심으로 가볍게 둘러보는 흐름을 추천해요.`,
  }
}

export function getRecommendationReasons({ course, date, spot }) {
  const audioCount = course.filter(item => findPlayableAudioSpot(item.rlteTatsNm)).length
  const courseCount = course.length
  const hasDateCongestion = date?.cnctrRate !== undefined
  const spotName = getDisplaySpotName(spot?.name, spot?.area) || '선택한 관광지'
  const formattedDate = formatDateYmd(date?.baseYmd)
  const reasons = [
    hasDateCongestion
      ? getCongestionReason({ date, formattedDate, spotName })
      : {
          title: `${spotName}을 중심으로 하루를 시작해요`,
          description: '선택한 관광지를 첫 장면으로 두고, 주변에서 이어가기 좋은 장소를 함께 묶었습니다.',
          dotClass: 'bg-emerald-500',
        },
    {
      title: `${spotName}과 함께 방문하기 좋은 주변 장소를 연결했어요`,
      description: '실제 연관 관광지 데이터를 기준으로 가까운 방문지를 포함해 이동 부담을 줄였습니다.',
      dotClass: 'bg-sky-500',
    },
    getAudioReason({ audioCount, courseCount }),
  ]

  if (spot?.auxiliarySpot) {
    reasons.push({
      title: `${getDisplaySpotName(spot.auxiliarySpot.name, spot?.area)}도 여정 안에 담았어요`,
      description: '오디오 해설을 들을 수 있는 중심 코스를 유지하면서, 직접 고른 관광지도 함께 들를 수 있게 구성했습니다.',
      dotClass: 'bg-amber-500',
    })
  }

  return reasons
}

function getCongestionReason({ date, formattedDate, spotName }) {
  const rate = Number(date.cnctrRate)

  if (rate <= 30) {
    return {
      title: `오늘 ${spotName}은 여유로운 편이에요`,
      description: `${formattedDate} 기준 혼잡도는 ${rate}%로 낮은 수준입니다. 여유로운 여행에 적합해요.`,
      dotClass: 'bg-emerald-500',
    }
  }

  if (rate <= 60) {
    return {
      title: `오늘 ${spotName}은 무난하게 둘러보기 좋아요`,
      description: `${formattedDate} 기준 혼잡도는 ${rate}%로 보통 수준입니다. 크게 부담 없이 방문하기 좋은 날이에요.`,
      dotClass: 'bg-emerald-500',
    }
  }

  return {
    title: `오늘 ${spotName}은 조금 붐빌 수 있어요`,
    description: `${formattedDate} 기준 혼잡도는 ${rate}%로 높은 수준입니다. 오래 머무르기보다 핵심 장소 중심의 짧은 일정으로 추천했어요.`,
    dotClass: 'bg-emerald-500',
  }
}

function getAudioReason({ audioCount, courseCount }) {
  if (audioCount >= 3) {
    return {
      title: '오디오 해설 중심으로 코스를 구성했어요',
      description: `현재 코스 ${courseCount}곳 중 ${audioCount}곳에서 공식 오디오 해설을 들을 수 있습니다.`,
      dotClass: 'bg-violet-500',
    }
  }

  if (audioCount > 0) {
    return {
      title: '일부 장소에서 오디오 해설을 들을 수 있어요',
      description: `현재 코스 ${courseCount}곳 중 ${audioCount}곳에서 공식 오디오 해설을 들을 수 있습니다.`,
      dotClass: 'bg-violet-500',
    }
  }

  return {
    title: '오디오보다는 이동 동선을 중심으로 구성했어요',
    description: `현재 코스 ${courseCount}곳에서는 공식 오디오보다 주변 방문 흐름과 쉬어가는 순서를 우선했습니다.`,
    dotClass: 'bg-violet-500',
  }
}

function roundToOneDecimal(value) {
  return Math.round(value * 10) / 10
}
