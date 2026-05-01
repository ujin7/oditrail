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
import BottomNav from './components/BottomNav'

export default function App() {
  return (
    <div className="max-w-md mx-auto min-h-screen bg-white relative">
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
      </Routes>
      <BottomNav />
    </div>
  )
}
