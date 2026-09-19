import { getImageUrl } from './audioUrl'
import { logger } from './logger'
import { getDisplaySpotName } from './spotName'

const KAKAO_SDK_URL = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.6/kakao.min.js'
const KAKAO_SDK_ID = 'kakao-js-sdk'
const DEFAULT_PUBLIC_SITE_URL = 'https://oditrail.vercel.app'

let sdkPromise = null

export async function shareTripToKakao(trip, sharedUrl) {
  try {
    if (!sharedUrl) throw new Error('공유 URL이 없습니다.')

    const kakao = await getKakaoSdk()
    const jsKey = import.meta.env.VITE_KAKAO_JS_KEY
    const imageUrl = getShareImageUrl(trip)

    if (!jsKey) throw new Error('Kakao JavaScript key is missing.')
    if (!kakao.isInitialized()) kakao.init(jsKey)

    logger.debug('Kakao share sharedUrl:', sharedUrl)
    logger.debug('Kakao share imageUrl:', imageUrl)
    logger.debug('Kakao SDK initialized:', kakao.isInitialized())

    kakao.Share.sendDefault({
      objectType: 'feed',
      content: {
        title: getShareTitle(trip),
        description: getShareDescription(trip),
        imageUrl,
        link: {
          mobileWebUrl: sharedUrl,
          webUrl: sharedUrl,
        },
      },
      buttons: [
        {
          title: '코스 보기',
          link: {
            mobileWebUrl: sharedUrl,
            webUrl: sharedUrl,
          },
        },
      ],
    })

    return { ok: true, fallback: false }
  } catch (error) {
    await copyShareLink(sharedUrl)
    return {
      ok: false,
      fallback: true,
      error,
    }
  }
}

function getKakaoSdk() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Kakao SDK needs a browser.'))
  if (window.Kakao) return Promise.resolve(window.Kakao)

  if (!sdkPromise) {
    sdkPromise = new Promise((resolve, reject) => {
      const existingScript = document.getElementById(KAKAO_SDK_ID)

      if (existingScript) {
        existingScript.addEventListener('load', () => resolve(window.Kakao))
        existingScript.addEventListener('error', () => reject(new Error('Failed to load Kakao SDK.')))
        return
      }

      const script = document.createElement('script')
      script.id = KAKAO_SDK_ID
      script.src = KAKAO_SDK_URL
      script.async = true
      script.onload = () => {
        if (window.Kakao) resolve(window.Kakao)
        else reject(new Error('Kakao SDK is unavailable.'))
      }
      script.onerror = () => reject(new Error('Failed to load Kakao SDK.'))
      document.head.appendChild(script)
    })
  }

  return sdkPromise
}

function getShareTitle(trip) {
  return trip?.title || getDisplaySpotName(trip?.spot?.name || 'OdiTrail 여행 코스', trip?.spot?.area)
}

function getShareDescription(trip) {
  const course = trip?.course || trip?.spots || []
  const date = getTripDate(trip)
  const spotText = `${course.length}개 장소`

  return date ? `${spotText} · ${date}` : spotText
}

function getShareImageUrl(trip) {
  // 여행 데이터에서 이미지 URL을 우선 찾기
  const imageUrl = trip?.thumbnail_url || trip?.thumbnailUrl || getImageUrl(trip?.course?.[0]) || getImageUrl(trip?.spots?.[0])
  const resolvedImageUrl = resolvePublicImageUrl(imageUrl)

  logger.debug('Kakao share candidate imageUrl:', resolvedImageUrl)

  // 실제 이미지 URL이 있으면 사용, 없으면 기본 이미지 사용
  return resolvedImageUrl || `${getPublicSiteUrl()}/kakao-share.png`
}

function getTripDate(trip) {
  if (typeof trip?.date === 'string') return trip.date
  return trip?.date?.baseYmd || trip?.originalDate?.baseYmd || ''
}

async function copyShareLink(link) {
  if (!link || typeof navigator === 'undefined' || !navigator.clipboard) return
  await navigator.clipboard.writeText(link)
}

function resolvePublicImageUrl(imageUrl) {
  if (!imageUrl) return ''
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl
  if (!imageUrl.startsWith('/')) return ''
  return `${getPublicSiteUrl()}${imageUrl}`
}

function getPublicSiteUrl() {
  const siteUrl = import.meta.env.VITE_PUBLIC_SITE_URL || DEFAULT_PUBLIC_SITE_URL
  return siteUrl.replace(/\/$/, '')
}
