import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AuthPage from './pages/AuthPage.jsx'
import CustomerPages from './pages/customer/CustomerPages.jsx'
import AdminPages from './pages/admin/AdminPages.jsx'
import PharmacyPages from './pages/pharmacy/PharmacyPages.jsx'
import PortalLayout from './layouts/PortalLayout.jsx'
import { portalRoutes } from './routes/portalRoutes.js'
import './styles/app.css'
import { getDemoSession } from './services/mockApi.js'

const pages = { customer: CustomerPages, pharmacy: PharmacyPages, admin: AdminPages }

function PortalRoute({ page, role }) {
  const Page = pages[role]
  const location = useLocation()
  const session = getDemoSession()
  if (!session) {
    const loginPath = role === 'pharmacy' ? '/pharmacy/login' : role === 'admin' ? '/admin/login' : '/login'
    return <Navigate to={loginPath} replace state={{ from: location.pathname }} />
  }
  if (session.role !== role) {
    const destination = session.role === 'pharmacy' ? '/pharmacy/dashboard' : session.role === 'admin' ? '/admin/dashboard' : '/'
    return <Navigate to={destination} replace />
  }
  return <Page page={page} />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PortalLayout />}>
          {portalRoutes.map(({ path, page, role }) => (
            <Route key={path} path={path} element={<PortalRoute page={page} role={role} />} />
          ))}
        </Route>
        <Route path="/splash" element={<AuthPage page="splash" />} />
        <Route path="/welcome" element={<AuthPage page="welcome" />} />
        <Route path="/signup" element={<AuthPage page="signup" />} />
        <Route path="/login" element={<AuthPage page="login" />} />
        <Route path="/forgot-password" element={<AuthPage page="forgot" />} />
        <Route path="/verify-otp" element={<AuthPage page="otp" />} />
        <Route path="/reset-password" element={<AuthPage page="reset" />} />
        <Route path="/pharmacy/register" element={<AuthPage page="pharmacy-register" />} />
        <Route path="/pharmacy/login" element={<AuthPage page="pharmacy-login" />} />
        <Route path="/admin/login" element={<AuthPage page="admin-login" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
