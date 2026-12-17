import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import { AppShell } from './components/AppShell'
import { LoadingState } from './components/LoadingState'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import { ManagerReviewPage } from './pages/ManagerReviewPage'
import { MyUseCasesPage } from './pages/MyUseCasesPage'

function ProtectedLayout({ managerOnly = false }: { managerOnly?: boolean }) {
  const { user, profile, loading } = useAuth()
  if (loading || (user && !profile)) return <div className="full-loading"><LoadingState /></div>
  if (!user) return <Navigate to="/login" replace />
  if (managerOnly && profile?.role !== 'manager') return <Navigate to="/use-cases" replace />
  if (!managerOnly && profile?.role === 'manager') return <Navigate to="/dashboard" replace />
  return <AppShell />
}

export default function App() {
  return <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route element={<ProtectedLayout />}><Route path="/use-cases" element={<MyUseCasesPage />} /></Route>
    <Route element={<ProtectedLayout managerOnly />}><Route path="/dashboard" element={<DashboardPage />} /><Route path="/review" element={<ManagerReviewPage />} /></Route>
    <Route path="*" element={<Navigate to="/" replace />} />
    <Route path="/" element={<HomeRedirect />} />
  </Routes>
}

function HomeRedirect() {
  const { user, profile, loading } = useAuth()
  if (loading) return <div className="full-loading"><LoadingState /></div>
  if (!user) return <Navigate to="/login" replace />
  if (!profile) return <div className="full-loading"><LoadingState /></div>
  return <Navigate to={profile.role === 'manager' ? '/dashboard' : '/use-cases'} replace />
}
