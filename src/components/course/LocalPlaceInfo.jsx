import { isMealItem } from '../../utils/course'
import { getDisplayCourseItemName } from '../../utils/spotName'

export default function LocalPlaceInfo({ item }) {
  if (!item) return null

  const isMeal = isMealItem(item)
  const isFallback = Boolean(item.isLocalSearchFallback)
  const placeType = isMeal ? '식당' : '카페'
  const displayName = getDisplayCourseItemName(item)

  return (
    <section className="bg-white border border-gray-100 rounded-2xl px-5 py-4 shadow-sm mb-4">
      <p className="text-xs text-emerald-600 font-bold mb-1">
        {isMeal ? '점심 장소' : '쉬어가기'}
      </p>
      <h2 className="text-lg font-bold text-gray-800">{displayName}</h2>
      <p className="text-pretty-ko text-sm text-gray-500 mt-2 leading-relaxed">
        {isFallback
          ? `근처에서 조건에 맞는 ${placeType}을 자동으로 찾지 못했어요. 아래 버튼으로 카카오맵에서 직접 확인해보세요.`
          : `카카오 로컬에서 찾은 ${isMeal ? '주변 식사 장소' : '주변 카페'}예요. 다음 장소로 이동하기 전 잠시 머무르기 좋은 지점으로 코스에 넣었어요.`}
      </p>

      <div className="grid grid-cols-1 gap-2 mt-4">
        {item.address && <LocalInfoRow label="주소" value={item.address} />}
        {item.kakaoCategoryName && <LocalInfoRow label="분류" value={item.kakaoCategoryName} />}
        {Number.isFinite(Number(item.distance)) && (
          <LocalInfoRow label="거리" value={`이전 장소 기준 약 ${formatDistance(item.distance)}`} />
        )}
        {item.phone && <LocalInfoRow label="전화" value={item.phone} />}
        {isFallback && item.localSearchRadius && (
          <LocalInfoRow label="검색 범위" value={`이전 장소 기준 약 ${formatDistance(item.localSearchRadius)} 안에서 확인했어요.`} />
        )}
      </div>

      {item.placeUrl && (
        <a
          href={item.placeUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center border border-emerald-100 bg-emerald-50 text-emerald-700 px-4 py-2.5 rounded-xl font-bold text-sm mt-4"
        >
          {isFallback ? `카카오맵에서 ${placeType} 찾기` : '카카오맵에서 보기'}
        </a>
      )}
    </section>
  )
}

function LocalInfoRow({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-xl px-4 py-3">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-pretty-ko text-sm font-semibold text-gray-700 mt-1 leading-relaxed">{value}</p>
    </div>
  )
}

function formatDistance(distance) {
  const meters = Number(distance)
  if (!Number.isFinite(meters)) return ''
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)}km`
  return `${Math.round(meters)}m`
}
