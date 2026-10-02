import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getSpotList } from '../api/tourApi'
import raonHappyImage from '../assets/characters/raon/happy.webp'
import raonIconImage from '../assets/characters/raon/icon.webp'
import SpotList from '../components/spot/SpotList'
import SpotPreviewPanel from '../components/spot/SpotPreviewPanel'
import { getRegionCharacter } from '../data/regionCharacters'
import { normalizeRegion } from '../data/regions'
import { useTripStore } from '../stores/tripStore'
import { createSelectedSpotPayload, getUniqueSpots } from '../utils/audioCourse'
import { getErrorMessage } from '../utils/errors'
import { findExperienceContentFromDB, getExperienceContentsByRegionFromDB } from '../utils/experience'
import { getCategoryKey, normalizeSpotView } from '../components/spot/spotView'

const FILTERS = [
  { key: 'all', label: '전체' },
  { key: 'history', label: '역사' },
  { key: 'nature', label: '자연' },
  { key: 'culture', label: '문화' },
]

export default function SpotSelect() {
  const navigate = useNavigate()
  const storedRegion = useTripStore(state => state.selectedRegion)
  const region = useMemo(() => normalizeRegion(storedRegion), [storedRegion])
  const setSelectedSpotState = useTripStore(state => state.setSelectedSpot)
  const setSelectedCourse = useTripStore(state => state.setSelectedCourse)
  const clearCurrentTrip = useTripStore(state => state.clearCurrentTrip)
  const [spots, setSpots] = useState([])
  const [centerSpotCandidates, setCenterSpotCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedSpot, setSelectedSpot] = useState(null)
  const [selectedSpotIds, setSelectedSpotIds] = useState([])
  const [activeFilter, setActiveFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [previewSpot, setPreviewSpot] = useState(null)
  const [previewExperience, setPreviewExperience] = useState(null)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [previewError, setPreviewError] = useState('')
  const character = getRegionCharacter(region)

  const selectedSpots = selectedSpotIds
    .map(id => spots.find(spot => getSpotId(spot) === id))
    .filter(Boolean)

  const loadRegion = useCallback(async () => {
    try {
      const [currentItems, dbContents] = await Promise.all([
        getSpotList({ areaCd: region.areaCd, signguCd: region.signguCd }),
        getExperienceContentsByRegionFromDB(region.name),
      ])
      const currentSpots = dbContents.length > 0
        ? createDbSpotList(dbContents, currentItems, region)
        : getUniqueSpots(currentItems).filter(spot => spot.hasAudio)
      const localCenterSpots = currentSpots.filter(spot => spot.hasAudio).map(candidate => ({
        ...candidate,
        regionName: region.name,
        areaCd: region.areaCd,
        signguCd: region.signguCd,
      }))

      setSpots(currentSpots)
      setCenterSpotCandidates(localCenterSpots)
    } catch (caughtError) {
      setError(getErrorMessage(caughtError, '관광지 목록을 불러오지 못했습니다.'))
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

  const filteredSpots = useMemo(() => {
    const keyword = normalizeSearchText(searchQuery)

    return spots.filter(spot => {
      const view = normalizeSpotView(spot, '', region?.name)
      const matchesCategory = activeFilter === 'all' || view.categoryKey === activeFilter
      const matchesSearch = !keyword || normalizeSearchText([
        view.name,
        view.categoryLabel,
        view.summary,
        spot.api_title,
        spot.tAtsNm,
      ].filter(Boolean).join(' ')).includes(keyword)

      return matchesCategory && matchesSearch
    })
  }, [activeFilter, region?.name, searchQuery, spots])

  function activateSpot(spot) {
    const nextCenterSpot = spot.hasAudio ? spot : centerSpotCandidates[0]
    setSelectedSpot(nextCenterSpot || spot)
  }

  function handleSpotToggle(id) {
    const spot = spots.find(item => getSpotId(item) === id)
    if (!spot) return

    const isSelected = selectedSpotIds.includes(id)
    const nextIds = isSelected
      ? selectedSpotIds.filter(item => item !== id)
      : [...selectedSpotIds, id]

    setSelectedSpotIds(nextIds)

    if (!isSelected) {
      activateSpot(spot)
      return
    }

    if (selectedSpot && getSpotId(selectedSpot) === id) {
      const nextActiveSpot = spots.find(item => getSpotId(item) === nextIds[nextIds.length - 1])
      if (nextActiveSpot) {
        activateSpot(nextActiveSpot)
        return
      }

      setSelectedSpot(null)
    }
  }

  function handleRemoveSelected(id) {
    handleSpotToggle(id)
  }

  function handleResetSelectedSpot() {
    setSelectedSpot(null)
    setSelectedSpotIds([])
  }

  async function handleOpenPreview(spot) {
    setPreviewSpot(spot)
    setPreviewExperience(spot.experienceContent || null)
    setPreviewError('')
    setPreviewLoading(!spot.experienceContent)

    if (spot.experienceContent) return

    try {
      const experience = await findExperienceContentFromDB(spot.tAtsNm || spot.name)
      setPreviewExperience(experience)
    } catch (caughtError) {
      setPreviewError(getErrorMessage(caughtError, '미리보기 내용을 불러오지 못했습니다.'))
    } finally {
      setPreviewLoading(false)
    }
  }

  function handleClosePreview() {
    setPreviewSpot(null)
    setPreviewExperience(null)
    setPreviewError('')
    setPreviewLoading(false)
  }

  function handleContinueToDate() {
    if (!selectedSpot) return

    const selectedPayloads = selectedSpots.map(spot =>
      createSelectedSpotPayload(spot, spot.regionName || region.name)
    )

    setSelectedSpotState({
      ...createSelectedSpotPayload(selectedSpot, selectedSpot.regionName || region.name),
      selectedSpots: selectedPayloads,
    })
    setSelectedCourse([])
    clearCurrentTrip()
    navigate('/spot-date-select')
  }

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-5">
        <p className="text-sm font-bold text-[#075f5b]">관광지 목록을 불러오는 중...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-5">
        <p className="text-center text-sm font-bold text-red-500">{error}</p>
      </div>
    )
  }

  return (
    <div className={`min-h-dvh px-4 pt-0 lg:mx-auto lg:max-w-[1440px] lg:px-8 lg:py-8 ${selectedSpots.length > 0 ? 'pb-[14rem] sm:pb-[15rem] lg:pb-8' : 'pb-8'}`}>
      <MobileTopBar onMenu={() => {}} />

      <div className="mx-auto w-full max-w-[1320px]">
        <Breadcrumb onBack={() => navigate('/')} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <section className="min-w-0">
            <HeroCopy />

            <div className="mt-3 flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center lg:mt-4">
              <SearchBox value={searchQuery} onChange={setSearchQuery} />
              <CategoryTabs active={activeFilter} onChange={setActiveFilter} />
              <p className="shrink-0 text-sm font-bold text-[#5f5248]">전체 {spots.length}곳</p>
            </div>

            <div className="mb-3 mt-4">
              <p className="text-sm font-black text-[#075f5b]">
                {searchQuery.trim()
                  ? `'${searchQuery.trim()}' 검색 결과 ${filteredSpots.length}곳`
                  : `${getFilterLabel(activeFilter)} ${filteredSpots.length}곳`}
              </p>
            </div>

            <SpotList
              spots={filteredSpots}
              selected={selectedSpotIds}
              onPreview={handleOpenPreview}
              onToggle={handleSpotToggle}
              regionName={region?.name}
            />
          </section>

          <DesktopSelectionPanel
            onContinue={handleContinueToDate}
            onRemove={handleRemoveSelected}
            selectedSpots={selectedSpots}
          />
        </div>
      </div>

      {selectedSpots.length > 0 && (
        <MobileSelectionPanel
          onContinue={handleContinueToDate}
          onRemove={handleRemoveSelected}
          onReset={handleResetSelectedSpot}
          selectedSpots={selectedSpots}
        />
      )}

      <SpotPreviewPanel
        character={character}
        error={previewError}
        experience={previewExperience}
        loading={previewLoading}
        onClose={handleClosePreview}
        regionName={region?.name}
        spot={previewSpot}
      />
    </div>
  )
}

function MobileTopBar({ onMenu }) {
  return (
    <header className="-mx-4 mb-0 flex h-[74px] items-center justify-between border-b border-[#F4E8D9] bg-[#FFFAF5]/95 px-5 backdrop-blur lg:hidden">
      <Link to="/" className="flex items-center gap-2" aria-label="OdiTrail home">
        <img src={raonIconImage} alt="" className="h-11 w-11 rounded-2xl object-contain" />
        <div>
          <p className="text-lg font-black leading-none text-[#302B29]">OdiTrail</p>
          <p className="mt-1 text-xs font-bold text-[#88644F]">감성 오디오 여행</p>
        </div>
      </Link>
      <button type="button" onClick={onMenu} className="flex h-10 w-10 items-center justify-center text-[#302B29]" aria-label="메뉴 열기">
        <MenuIcon className="h-6 w-6" />
      </button>
    </header>
  )
}

function Breadcrumb({ onBack }) {
  return (
    <nav className="mb-3 mt-4 flex items-center gap-2 text-xs font-bold text-[#8a817a] lg:mt-0">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 hover:text-[#075f5b]">
        <HomeIcon className="h-3.5 w-3.5" />
        여행
      </button>
      <span>›</span>
      <span className="text-[#075f5b]">경주 관광지 선택</span>
    </nav>
  )
}

function HeroCopy() {
  return (
    <div className="relative overflow-hidden rounded-[28px] bg-[#f9f4ed]/70 px-4 py-4 lg:rounded-none lg:bg-transparent lg:px-0 lg:pb-2 lg:pt-3">
      <div className="pointer-events-none absolute inset-y-0 right-0 w-36 bg-[radial-gradient(circle_at_60%_30%,rgba(7,95,91,0.14),transparent_12rem)] lg:hidden" />
      <p className="hidden text-xs font-black uppercase tracking-[0.28em] text-[#88644F] lg:block">Gyeongju</p>
      <h1 className="relative text-balance-ko text-3xl font-black leading-tight text-[#075f5b] lg:mt-3 lg:text-5xl">
        어디부터 둘러볼까요?
      </h1>
      <p className="relative mt-2 text-pretty-ko text-sm font-semibold leading-relaxed text-[#3f342c] lg:text-lg">
        가고 싶은 관광지를 선택하면 라온이가 여행 코스를 만들어 드려요.
      </p>
    </div>
  )
}

function SearchBox({ value, onChange }) {
  return (
    <label className="relative block w-full md:min-w-[320px] md:flex-1 lg:max-w-[450px]">
      <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#075f5b]" />
      <input
        value={value}
        onChange={event => onChange(event.target.value)}
        className="h-14 w-full rounded-2xl border border-[#F4E8D9] bg-white px-12 text-sm font-bold text-[#302B29] shadow-[0_10px_24px_rgba(48,43,41,0.06)] outline-none transition-colors placeholder:text-[#8a817a] focus:border-[#075f5b]"
        placeholder="관광지 이름으로 검색하기 (예: 불국사, 첨성대)"
        type="search"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#f1f1ee] text-[#5f5248]"
          aria-label="검색어 지우기"
        >
          ×
        </button>
      )}
    </label>
  )
}

function CategoryTabs({ active, onChange }) {
  return (
    <div className="grid w-full grid-cols-4 rounded-full bg-[#eef3ee] p-1 sm:w-auto sm:min-w-[300px]">
      {FILTERS.map(filter => (
        <button
          key={filter.key}
          type="button"
          onClick={() => onChange(filter.key)}
          className={`h-11 rounded-full text-sm font-black transition-colors ${
            active === filter.key ? 'bg-[#075f5b] text-white shadow-sm' : 'text-[#075f5b] hover:bg-white/70'
          }`}
        >
          {filter.label}
        </button>
      ))}
    </div>
  )
}

function DesktopSelectionPanel({ selectedSpots, onRemove, onContinue }) {
  return (
    <aside className="hidden lg:sticky lg:top-24 lg:block">
      <section className="rounded-[28px] border border-[#F4E8D9] bg-white/88 p-6 shadow-[0_18px_44px_rgba(48,43,41,0.08)] backdrop-blur">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-black text-[#075f5b]">나의 경주 여행</p>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-[#667085]">
              선택한 관광지로 라온이가 최적의 여행 코스를 만들어드려요.
            </p>
          </div>
          <img src={raonHappyImage} alt="" className="h-20 w-20 shrink-0 object-contain" />
        </div>

        <div className="mt-5 border-t border-[#F4E8D9] pt-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-black text-[#075f5b]">선택한 관광지</h2>
            <span className="text-sm font-black text-[#075f5b]">{selectedSpots.length}개</span>
          </div>

          <div className="flex flex-col gap-3">
            {selectedSpots.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#cfe3d9] bg-white/70 px-5 py-8 text-center">
                <p className="text-sm font-bold text-[#8a817a]">관광지를 선택해보세요.</p>
              </div>
            ) : (
              <>
                {selectedSpots.map(spot => (
                  <SelectedSpotRow key={getSpotId(spot)} spot={spot} onRemove={() => onRemove(getSpotId(spot))} />
                ))}
                <div className="rounded-2xl border border-dashed border-[#cfe3d9] bg-white/70 px-5 py-5 text-center">
                  <p className="text-sm font-bold text-[#8a817a]">더 많은 관광지를 선택해보세요!</p>
                </div>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          disabled={selectedSpots.length === 0}
          className="mt-5 flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-[#075f5b] text-lg font-black text-white shadow-lg shadow-[#075f5b]/15 transition-colors hover:bg-[#044744] disabled:opacity-40"
        >
          <CalendarIcon className="h-5 w-5" />
          날짜 선택하기
          <ArrowRightIcon className="h-5 w-5" />
        </button>
      </section>
    </aside>
  )
}

function MobileSelectionPanel({ selectedSpots, onRemove, onReset, onContinue }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <section className="fixed inset-x-0 bottom-0 z-40 rounded-t-[28px] border border-[#F4E8D9] bg-white/96 px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-18px_40px_rgba(48,43,41,0.14)] backdrop-blur lg:hidden">
      <div className="mx-auto max-w-md">
        <button
          type="button"
          onClick={() => setExpanded(current => !current)}
          className="mx-auto mb-3 flex h-7 w-16 items-center justify-center rounded-full bg-[#eef3ee] text-[#075f5b]"
          aria-label={expanded ? '선택 요약 접기' : '선택 요약 펼치기'}
        >
          <ChevronDownIcon className={`h-4 w-4 transition-transform ${expanded ? '' : 'rotate-180'}`} />
        </button>

        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <img src={raonHappyImage} alt="" className="h-12 w-12 shrink-0 object-contain" />
            <div className="min-w-0">
              <h2 className="text-base font-black text-[#075f5b]">
                선택한 관광지 <span className="ml-1">{selectedSpots.length}개</span>
              </h2>
              <p className="line-clamp-1 text-xs font-bold text-[#88644F]">
                {selectedSpots.map(spot => normalizeSpotView(spot).name).join(', ')}
              </p>
            </div>
          </div>
          <button type="button" onClick={onReset} className="shrink-0 text-xs font-black text-[#88644F]">
            전체 지우기
          </button>
        </div>

        {expanded && (
          <div className="flex items-start gap-3 overflow-x-auto pb-2">
            {selectedSpots.map(spot => (
              <SelectedSpotThumb key={getSpotId(spot)} spot={spot} onRemove={() => onRemove(getSpotId(spot))} />
            ))}
            <div className="flex w-16 shrink-0 flex-col items-center gap-1">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-dashed border-[#cfe3d9] bg-white text-2xl text-[#8a817a]">
                +
              </div>
              <p className="text-center text-[11px] font-bold text-[#8a817a]">추가하기</p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onContinue}
          className="mt-2 flex h-14 w-full items-center justify-center gap-3 whitespace-nowrap rounded-2xl bg-[#075f5b] text-base font-black text-white shadow-lg shadow-[#075f5b]/15"
        >
          <CalendarIcon className="h-5 w-5" />
          날짜 선택하기
          <ArrowRightIcon className="h-5 w-5" />
        </button>
      </div>
    </section>
  )
}

function SelectedSpotRow({ spot, onRemove }) {
  const view = normalizeSpotView(spot)

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[#F4E8D9] bg-white px-3 py-3">
      <DragHandleIcon className="h-5 w-5 shrink-0 text-[#b8aaa1]" />
      <img src={view.imageUrl} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 text-sm font-black text-[#302B29]">{view.name}</p>
        <span className="mt-1 inline-flex rounded-full bg-[#fff1d8] px-2.5 py-1 text-xs font-black text-[#7a4b20]">
          {view.categoryLabel}
        </span>
      </div>
      <button type="button" onClick={onRemove} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3f0ec] text-xl text-[#8a817a]" aria-label={`${view.name} 제거`}>
        ×
      </button>
    </div>
  )
}

function SelectedSpotThumb({ spot, onRemove }) {
  const view = normalizeSpotView(spot)

  return (
    <div className="relative flex w-16 shrink-0 flex-col items-center gap-1">
      <img src={view.imageUrl} alt="" className="h-14 w-14 rounded-2xl object-cover" />
      <button type="button" onClick={onRemove} className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-sm font-bold text-[#075f5b] shadow" aria-label={`${view.name} 제거`}>
        −
      </button>
      <p className="line-clamp-1 w-full text-center text-[11px] font-bold text-[#302B29]">{view.name}</p>
    </div>
  )
}

function getFilterLabel(activeFilter) {
  if (activeFilter === 'all') return '전체'
  return FILTERS.find(filter => filter.key === activeFilter)?.label || '전체'
}

function getSpotId(spot = {}) {
  return String(spot.id || spot.tAtsCd || spot.tAtsNm || spot.name)
}

function createDbSpotList(contents = [], tourItems = [], region) {
  const tourSpots = getUniqueSpots(tourItems)

  return contents
    .map(content => {
      const tourSpot = findMatchingTourSpot(content, tourSpots)
      const title = content.title || content.spot_name || content.api_title
      const apiTitle = content.api_title || title
      const hasAudio = Boolean(
        content.has_official_audio ||
        content.audio_url ||
        content.script ||
        content.story ||
        content.tts_script
      )

      return {
        ...tourSpot,
        id: content.id || content.spot_id || title,
        tAtsCd: content.id || content.spot_id || tourSpot?.tAtsCd || title,
        tAtsNm: title,
        name: title,
        api_title: apiTitle,
        category: normalizeContentCategory(content.category || tourSpot?.rlteCtgryLclsNm || '역사'),
        rlteCtgryLclsNm: normalizeContentCategory(content.category || tourSpot?.rlteCtgryLclsNm || '역사'),
        rlteCtgryMclsNm: region.name,
        area: region.name,
        regionName: region.name,
        areaCd: region.areaCd,
        signguCd: region.signguCd,
        lat: content.lat ?? tourSpot?.lat,
        lng: content.lng ?? tourSpot?.lng,
        mapY: content.lat ?? tourSpot?.mapY,
        mapX: content.lng ?? tourSpot?.mapX,
        imageUrl: content.thumbnail_url || tourSpot?.firstimage || '',
        thumbnailUrl: content.thumbnail_url || tourSpot?.firstimage || '',
        heroUrl: content.hero_url || '',
        detailImageUrls: content.detail_image_urls || [],
        sortOrder: content.sort_order ?? 0,
        cnctrRate: tourSpot?.cnctrRate,
        baseYmd: tourSpot?.baseYmd,
        hasAudio,
        audioSpot: makeAudioSpot(content, region),
        experienceContent: content,
      }
    })
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.tAtsNm.localeCompare(b.tAtsNm, 'ko'))
}

function normalizeContentCategory(category) {
  const key = getCategoryKey(category)
  if (key === 'nature') return '자연'
  if (key === 'culture') return '문화'
  return '역사'
}

function makeAudioSpot(content, region) {
  if (!content.odii_tid || !content.odii_tlid) return null

  return {
    tid: content.odii_tid,
    tlid: content.odii_tlid,
    title: content.api_title || content.title,
    area: region.name,
  }
}

function findMatchingTourSpot(content, tourSpots = []) {
  const names = [content.title, content.api_title]
    .map(normalizeComparableName)
    .filter(Boolean)

  if (names.length === 0) return null

  return tourSpots.find(spot => {
    const tourNames = [spot.tAtsNm, spot.name, spot.title]
      .map(normalizeComparableName)
      .filter(Boolean)

    return tourNames.some(tourName =>
      names.some(name =>
        tourName === name ||
        (tourName.length >= 4 && name.includes(tourName)) ||
        (name.length >= 4 && tourName.includes(name))
      )
    )
  }) || null
}

function normalizeComparableName(value = '') {
  return String(value)
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/경주시|경주/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .trim()
    .toLowerCase()
}

function normalizeSearchText(value = '') {
  return String(value)
    .replace(/\s+/g, '')
    .trim()
    .toLowerCase()
}

function SearchIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

function MenuIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
      <path d="M5 7h14" />
      <path d="M5 12h14" />
      <path d="M5 17h14" />
    </svg>
  )
}

function HomeIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 11.5 12 5l8 6.5" />
      <path d="M6.5 10.5V20h11v-9.5" />
    </svg>
  )
}

function ChevronDownIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function CalendarIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="5" width="16" height="15" rx="3" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
      <path d="M4 10h16" />
    </svg>
  )
}

function ArrowRightIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  )
}

function DragHandleIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <circle cx="8" cy="7" r="1.4" />
      <circle cx="8" cy="12" r="1.4" />
      <circle cx="8" cy="17" r="1.4" />
      <circle cx="14" cy="7" r="1.4" />
      <circle cx="14" cy="12" r="1.4" />
      <circle cx="14" cy="17" r="1.4" />
    </svg>
  )
}
