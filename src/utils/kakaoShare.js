import { getImageUrl } from './audioUrl'
import { logger } from './logger'

const KAKAO_SDK_URL = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.6/kakao.min.js'
const KAKAO_SDK_ID = 'kakao-js-sdk'
const DEFAULT_SHARE_IMAGE_URL = 'https://oditrail.vercel.app/kakao-share.png'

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
  return trip?.title || trip?.spot?.name || 'OdiTrail 여행 코스'
}

function getShareDescription(trip) {
  const course = trip?.course || trip?.spots || []
  const date = getTripDate(trip)
  const spotText = `${course.length}개 장소`

  return date ? `${spotText} · ${date}` : spotText
}

function getShareImageUrl(trip) {
  const imageUrl = trip?.thumbnail_url || trip?.thumbnailUrl || getImageUrl(trip?.course?.[0]) || getImageUrl(trip?.spots?.[0])

  if (isPublicHttpsImageUrl(imageUrl)) return imageUrl
  return DEFAULT_SHARE_IMAGE_URL
}

function getTripDate(trip) {
  if (typeof trip?.date === 'string') return trip.date
  return trip?.date?.baseYmd || trip?.originalDate?.baseYmd || ''
}

async function copyShareLink(link) {
  if (!link || typeof navigator === 'undefined' || !navigator.clipboard) return
  await navigator.clipboard.writeText(link)
}

function isPublicHttpsImageUrl(value) {
  return typeof value === 'string' &&
    /^https:\/\//i.test(value) &&
    !value.startsWith('https://localhost') &&
    !value.includes('127.0.0.1') &&
    !value.startsWith('blob:') &&
    !value.startsWith('data:') &&
    !value.endsWith('.svg')
}
