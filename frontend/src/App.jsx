import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './components/AuthContext'
import AuthModal from './components/AuthModal'
import TopNav from './components/TopNav'
import Home from './pages/Home'
import Library from './pages/Library'
import Keywords from './pages/Keywords'
import Analysis from './pages/Analysis'
import Collect from './pages/Collect'
import Risk from './pages/Risk'
import Graph from './pages/Graph'
import Audit from './pages/Audit'
import About from './pages/About'

export default function App() {
  return (
    <AuthProvider>
      <TopNav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/library" element={<Library />} />
        <Route path="/keywords" element={<Keywords />} />
        <Route path="/analysis" element={<Analysis />} />
        <Route path="/collect" element={<Collect />} />
        <Route path="/risk" element={<Risk />} />
        <Route path="/graph" element={<Graph />} />
        <Route path="/audit" element={<Audit />} />
        <Route path="/about" element={<About />} />
      </Routes>
      <AuthModal />
    </AuthProvider>
  )
}
