import { lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import DesktopHeader from './components/DesktopHeader'

const Home = lazy(() => import('./pages/Home'))
const DateSearch = lazy(() => import('./pages/DateSearch'))
const RegionSelect = lazy(() => import('./pages/RegionSelect'))
const SpotSelect = lazy(() => import('./pages/SpotSelect'))
const SpotDateSelect = lazy(() => import('./pages/SpotDateSelect'))
const Result = lazy(() => import('./pages/Result'))
const CourseSpotDetail = lazy(() => import('./pages/CourseSpotDetail'))
const Explore = lazy(() => import('./pages/Explore'))
const Audio = lazy(() => import('./pages/Audio'))
const Journey = lazy(() => import('./pages/Journey'))
const JourneySummary = lazy(() => import('./pages/JourneySummary'))
const Saved = lazy(() => import('./pages/Saved'))
const SavedTripDetail = lazy(() => import('./pages/SavedTripDetail'))
const My = lazy(() => import('./pages/My'))
const SharedTrip = lazy(() => import('./pages/SharedTrip'))

export default function App() {
  const location = useLocation()
  const hideBottomNav = ['/spot-select', '/journey-summary'].some(path =>
    location.pathname === path || location.pathname.startsWith(`${path}/`)
  )

  return (
    <div className="gyeongju-surface min-h-dvh">
      <DesktopHeader />

      <main className="min-h-dvh w-full">
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/date-search" element={<DateSearch />} />
            <Route path="/region-select" element={<RegionSelect />} />
            <Route path="/spot-select" element={<SpotSelect />} />
            <Route path="/spot-date-select" element={<SpotDateSelect />} />
            <Route path="/result" element={<Result />} />
            <Route path="/course-spot/:index" element={<CourseSpotDetail />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/audio" element={<Audio />} />
            <Route path="/journey" element={<Journey />} />
            <Route path="/journey-summary" element={<JourneySummary />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/saved/:id" element={<SavedTripDetail />} />
            <Route path="/shared/:id" element={<SharedTrip />} />
            <Route path="/my" element={<My />} />
          </Routes>
        </Suspense>
      </main>

      {!hideBottomNav && <BottomNav />}
    </div>
  )
}

function PageLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-5">
      <p className="text-sm font-bold text-emerald-700">페이지를 불러오는 중...</p>
    </div>
  )
}
