import { useEffect, useState } from 'react'
import { getCart, getDemoLocation, setPreviewCustomerSession } from '../services/mockApi.js'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Activity, Bell, Boxes, Building2, ClipboardList, FileCheck2, Flag, LayoutDashboard, LogOut, MapPin, Menu, Pill, Search, Settings, Shield, ShoppingCart, Users, X } from 'lucide-react'

const navigation = {
  customer: [
    { label: 'Overview', path: '/customer', icon: LayoutDashboard },
    { label: 'Find medicine', path: '/medicines', icon: Search },
    { label: 'Compare prices', path: '/price-comparison', icon: Activity },
    { label: 'My orders', path: '/orders', icon: ClipboardList },
    { label: 'Nearby pharmacies', path: '/pharmacies', icon: MapPin },
    { label: 'My profile', path: '/profile', icon: Settings },
  ],
  pharmacy: [
    { label: 'Overview', path: '/pharmacy/dashboard', icon: LayoutDashboard },
    { label: 'Inventory', path: '/pharmacy/inventory', icon: Boxes },
    { label: 'Pharmacy profile', path: '/pharmacy/profile', icon: Building2 },
    { label: 'Verification', path: '/pharmacy/verification', icon: FileCheck2 },
  ],
  admin: [
    { label: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Registration requests', path: '/admin/requests', icon: ClipboardList, badge: '3' },
    { label: 'Pharmacy listings', path: '/admin/pharmacies', icon: Building2 },
    { label: 'Medicine listings', path: '/admin/listings', icon: Boxes },
    { label: 'Flagged listings', path: '/admin/flags', icon: Flag },
    { label: 'User accounts', path: '/admin/users', icon: Users },
    { label: 'Complaints & reports', path: '/admin/reports', icon: Flag },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
  ],
}

const roleTitles = { customer: 'Customer space', pharmacy: 'Pharmacy portal', admin: 'Admin console' }

export default function PortalLayout({ children }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notificationsRead, setNotificationsRead] = useState(false)
  const [locationName, setLocationName] = useState(getDemoLocation)
  const [cartCount, setCartCount] = useState(() => getCart().reduce((sum, item) => sum + item.quantity, 0))

  useEffect(() => {
    const updateCartCount = () => setCartCount(getCart().reduce((sum, item) => sum + item.quantity, 0))
    const updateOnStorage = (event) => { if (event.key === 'pharmcare:cart') updateCartCount() }
    const updateDeliveryLocation = (event) => setLocationName(event.detail?.location || '')
    window.addEventListener('pharmcare:cart-change', updateCartCount)
    window.addEventListener('storage', updateOnStorage)
    window.addEventListener('pharmcare:delivery-location-change', updateDeliveryLocation)
    return () => {
      window.removeEventListener('pharmcare:cart-change', updateCartCount)
      window.removeEventListener('storage', updateOnStorage)
      window.removeEventListener('pharmcare:delivery-location-change', updateDeliveryLocation)
    }
  }, [])
  const role = pathname.startsWith('/admin') ? 'admin' : pathname.startsWith('/pharmacy') ? 'pharmacy' : 'customer'
  const displayName = role === 'admin' ? 'Sam Bennett' : role === 'pharmacy' ? 'Greenleaf Pharmacy' : 'Jamie Rivera'
  const homePath = role === 'customer' ? '/customer' : `/${role}/dashboard`

  function logout() {
    if (import.meta.env.DEV) setPreviewCustomerSession(false)
    navigate('/login', { replace: true })
  }

  return (
    <>
    {import.meta.env.DEV && <aside className="dev-preview-banner"><span><strong>Development preview</strong> · No real account is authenticated.</span><Link to="/login">Return to login</Link></aside>}
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <Link className="brand-lockup" to={homePath} onClick={() => setMenuOpen(false)}>
          <span className="brand-symbol"><Pill size={19} strokeWidth={2.2} /></span>
          <span>pharm<span>care</span><small>CARE, CLOSER</small></span>
        </Link>
        <div className="workspace-switcher">
          <span className={`workspace-icon ${role}`}><Shield size={17} /></span>
          <span><small>WORKSPACE</small><strong>{roleTitles[role]}</strong></span>
          <select aria-label="Switch workspace" value={role} onChange={(event) => navigate(event.target.value === 'customer' ? '/customer' : `/${event.target.value}/dashboard`)}>
            <option value="customer">Customer space</option>
            <option value="pharmacy">Pharmacy portal</option>
            <option value="admin">Admin console</option>
          </select>
        </div>
        <div className="nav-caption">MENU</div>
        <nav className="side-nav" aria-label={`${roleTitles[role]} navigation`}>
          {navigation[role].map(({ label, path, icon: Icon, badge }) => (
            <NavLink key={path} to={path} end={path === '/customer'} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{badge && <small>{badge}</small>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="support-note"><span className="support-orbit"><Activity size={17} /></span><strong>Here for your health</strong><p>Trusted local care, all in one place.</p><Link to="/pharmacies">Explore care <span>↗</span></Link></div>
          <div className="sidebar-user"><span className="avatar">{role === 'pharmacy' ? 'G' : role === 'admin' ? 'S' : 'J'}</span><span><strong>{displayName}</strong><small>{role === 'admin' ? 'Administrator' : role === 'pharmacy' ? 'Verified partner' : 'Personal account'}</small></span><button aria-label="Open profile" onClick={() => navigate(role === 'admin' ? '/admin/users' : role === 'pharmacy' ? '/pharmacy/profile' : '/profile')}><Settings size={16} /></button><button aria-label="Log out" onClick={logout}><LogOut size={16} /></button></div>
        </div>
      </aside>
      {menuOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <div className="main-column">
        <header className="topbar">
          <button className="icon-button menu-button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          <div className="breadcrumb"><span>PharmCare</span><b>/</b><strong>{pathname === '/customer' ? 'Overview' : pathname.split('/').filter(Boolean).at(-1)?.replaceAll('-', ' ')}</strong></div>
          <div className="topbar-tools"><div className="location-label" aria-live="polite" title={locationName || 'Select delivery location'}><MapPin size={14} /><span>{locationName || 'Select delivery location'}</span></div>{role === 'customer' && <Link className="icon-button cart-button" to="/cart" aria-label={`Cart with ${cartCount} items`}><ShoppingCart size={18} /><span>{cartCount}</span></Link>}<button className="icon-button notification-button" aria-label={notificationsRead ? 'Notifications read' : 'Mark notifications as read'} aria-pressed={notificationsRead} title={notificationsRead ? 'Notifications are up to date' : 'Mark notifications as read'} onClick={() => setNotificationsRead(true)}><Bell size={18} />{!notificationsRead && <i />}</button><button type="button" className="topbar-avatar" aria-label="Open profile" onClick={() => navigate(role === 'admin' ? '/admin/users' : role === 'pharmacy' ? '/pharmacy/profile' : '/profile')}>{role === 'admin' ? 'S' : role === 'pharmacy' ? 'G' : 'J'}</button></div>
        </header>
        <main className="page-content">{children || <Outlet />}</main>
        <footer className="app-footer"><span>© 2026 PharmCare</span><span>Local care, made easier</span></footer>
      </div>
    </div>
    </>
  )
}
