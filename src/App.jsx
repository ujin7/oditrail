import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import DateSearch from './pages/DateSearch'
import RegionSelect from './pages/RegionSelect'
import SpotSelect from './pages/SpotSelect'
import Result from './pages/Result'
import CourseSpotDetail from './pages/CourseSpotDetail'
import Explore from './pages/Explore'
import Audio from './pages/Audio'
import Journey from './pages/Journey'
import JourneySummary from './pages/JourneySummary'
import Saved from './pages/Saved'
import SavedTripDetail from './pages/SavedTripDetail'
import My from './pages/My'
import SharedTrip from './pages/SharedTrip'
import BottomNav from './components/BottomNav'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 lg:bg-slate-50">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl lg:gap-6 lg:px-6">
        <BottomNav />

        <main className="min-h-screen w-full bg-white lg:my-6 lg:min-h-[calc(100vh-3rem)] lg:overflow-hidden lg:rounded-[28px] lg:border lg:border-gray-100 lg:shadow-sm [&>*]:lg:pb-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/date-search" element={<DateSearch />} />
            <Route path="/region-select" element={<RegionSelect />} />
            <Route path="/spot-select" element={<SpotSelect />} />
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
        </main>
      </div>
    </div>
  )
}
