import { logger } from './logger'

const KAKAO_MAP_SDK_ID = 'kakao-map-sdk'
const KAKAO_MAP_SDK_BASE = 'https://dapi.kakao.com/v2/maps/sdk.js'
const KAKAO_MAP_LOAD_TIMEOUT = 8000

let kakaoMapPromise = null

export function loadKakaoMapSdk() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Kakao Map SDK needs a browser.'))
  }

  const jsKey = import.meta.env.VITE_KAKAO_JS_KEY?.trim()

  console.log('KAKAO KEY:', import.meta.env.VITE_KAKAO_JS_KEY)

  if (!jsKey) {
    return Promise.reject(new Error('Kakao JavaScript key is missing.'))
  }

  if (window.kakao?.maps) {
    return resolveKakaoMaps()
  }

  if (!kakaoMapPromise) {
    kakaoMapPromise = new Promise((resolve, reject) => {
      const existingScript = document.getElementById(KAKAO_MAP_SDK_ID)
      const timeout = window.setTimeout(() => {
        reject(new Error('Kakao Map SDK load timeout.'))
      }, KAKAO_MAP_LOAD_TIMEOUT)

      function resolveLoadedSdk() {
        resolveKakaoMaps()
          .then(kakao => {
            window.clearTimeout(timeout)
            resolve(kakao)
          })
          .catch(error => {
            window.clearTimeout(timeout)
            reject(error)
          })
      }

      function rejectLoad(error) {
        window.clearTimeout(timeout)
        reject(error)
      }

      if (existingScript) {
        if (window.kakao?.maps) {
          resolveLoadedSdk()
          return
        }

        existingScript.addEventListener('load', resolveLoadedSdk, { once: true })
        existingScript.addEventListener('error', () => rejectLoad(new Error('Failed to load Kakao Map SDK.')), { once: true })
        return
      }

      const script = document.createElement('script')
      script.id = KAKAO_MAP_SDK_ID
      script.src = `${KAKAO_MAP_SDK_BASE}?appkey=${encodeURIComponent(jsKey)}&autoload=false`
      script.async = true
      logger.debug('Kakao Map SDK src:', maskKakaoAppKey(script.src))
      logger.debug('Kakao Map current origin:', window.location.origin)
      script.onload = resolveLoadedSdk
      script.onerror = () => rejectLoad(new Error('Failed to load Kakao Map SDK.'))
      document.head.appendChild(script)
    }).catch(error => {
      logger.debug('Kakao Map SDK load failed:', error)
      kakaoMapPromise = null
      throw error
    })
  }

  return kakaoMapPromise
}

function resolveKakaoMaps() {
  return new Promise((resolve, reject) => {
    if (!window.kakao?.maps) {
      reject(new Error('Kakao Map SDK is unavailable.'))
      return
    }

    if (typeof window.kakao.maps.load === 'function') {
      window.kakao.maps.load(() => resolve(window.kakao))
      return
    }

    resolve(window.kakao)
  })
}

function maskKakaoAppKey(url) {
  return url.replace(/appkey=([^&]+)/, 'appkey=***')
}
