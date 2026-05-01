import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { REGIONS } from '../data/regions'
import { EXPERIENCE_REGION_FALLBACKS, getExperienceRegionsFromDB } from '../utils/experience'
import { writeSession } from '../utils/session'

export default function RegionSelect() {
  const navigate = useNavigate()
  const [regions, setRegions] = useState(() => getServiceRegions(EXPERIENCE_REGION_FALLBACKS))

  function handleSelect(region) {
    writeSession('selectedRegion', region)
    navigate('/spot-select')
  }

  useEffect(() => {
    let ignore = false

    async function loadRegions() {
      const dbRegionNames = await getExperienceRegionsFromDB()
      const nextRegions = getServiceRegions(dbRegionNames)
      if (!ignore) setRegions(nextRegions.length ? nextRegions : getServiceRegions(EXPERIENCE_REGION_FALLBACKS))
    }

    loadRegions()

    return () => {
      ignore = true
    }
  }, [])

  return (
    <div className="pb-20">
      <div className="bg-emerald-700 text-white px-5 pt-12 pb-6">
        <button onClick={() => navigate('/')} className="text-emerald-300 text-sm mb-2">
          뒤로
        </button>
        <h1 className="text-2xl font-bold">지역 선택</h1>
        <p className="text-emerald-200 text-sm mt-1">
          현재는 구미, 청송, 안동, 경주를 중심으로 체험형 코스를 제공합니다.
        </p>
      </div>

      <div className="px-5 mt-5 flex flex-col gap-3">
        {regions.map(region => (
          <button
            key={region.signguCd}
            onClick={() => handleSelect(region)}
            className="flex items-center justify-between bg-white border border-gray-200 rounded-2xl px-5 py-4 shadow-sm active:bg-emerald-50 transition-colors"
          >
            <div className="text-left">
              <p className="font-semibold text-gray-800">{region.name}</p>
              <p className="text-sm text-gray-400">경상북도</p>
            </div>
            <span className="text-gray-300 text-xl">›</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function getServiceRegions(regionNames) {
  const serviceNames = new Set(EXPERIENCE_REGION_FALLBACKS)
  const requestedNames = regionNames?.length ? regionNames : EXPERIENCE_REGION_FALLBACKS

  return REGIONS.filter(region => {
    const normalizedRegion = normalizeRegionName(region.name)
    if (!serviceNames.has(normalizedRegion)) return false

    return requestedNames.some(name => {
      const normalizedName = normalizeRegionName(name)
      return normalizedRegion.includes(normalizedName) || normalizedName.includes(normalizedRegion)
    })
  })
}

function normalizeRegionName(name) {
  return name?.replace(/[시군구]$/, '').trim() || ''
}
