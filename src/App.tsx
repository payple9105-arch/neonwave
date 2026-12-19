import { lazy, Suspense } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import PlayerBar from './components/PlayerBar'
import Toasts from './components/Toasts'
import Welcome from './components/Welcome'
import ErrorBoundary from './components/ErrorBoundary'

const Create = lazy(() => import('./pages/Create'))
const Library = lazy(() => import('./pages/Library'))
const Explore = lazy(() => import('./pages/Explore'))
const Playlists = lazy(() => import('./pages/Playlists'))
const SongPage = lazy(() => import('./pages/SongPage'))
const Settings = lazy(() => import('./pages/Settings'))
const Legal = lazy(() => import('./pages/Legal'))

const NAV = [
  ['/', '⚡', 'Crear'],
  ['/library', '♫', 'Biblioteca'],
  ['/explore', '✦', 'Explorar'],
  ['/playlists', '☰', 'Listas'],
  ['/settings', '⚙', 'Perfil'],
] as const

const NotFound = () => (
  <section className="page"><h1>404</h1><p className="sub">Esta página no existe.</p><Link to="/" className="cta small linkbtn">Ir al inicio</Link></section>
)

export default function App() {
  return (
    <div className="shell">
      <a href="#main" className="skip">Saltar al contenido</a>
      <nav className="nav" aria-label="Principal">
        <div className="logo">NEON<span>WAVE</span></div>
        {NAV.map(([to, icon, label]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}>
            <i aria-hidden>{icon}</i><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <main id="main">
        <ErrorBoundary>
          <Suspense fallback={<div className="page"><div className="skel" /><div className="skel" /><div className="skel" /></div>}>
            <Routes>
              <Route path="/" element={<Create />} />
              <Route path="/library" element={<Library />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/playlists" element={<Playlists />} />
              <Route path="/song/:id" element={<SongPage />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/legal/:doc" element={<Legal />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <PlayerBar />
      <Toasts />
      <Welcome />
    </div>
  )
}
