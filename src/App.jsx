
import {
  LayoutDashboard,
  Building2,
  ShieldCheck,
  ClipboardList,
  AlertTriangle,
  Flag,
  Users,
  Settings,
  Bell,
  Clock,
  TrendingUp,
  ChevronRight
} from 'lucide-react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ComparePrices from './pages/customer/ComparePrices.jsx';
import CustomerPages from './pages/customer/CustomerPages.jsx';
import PharmacyPages from './pages/pharmacy/PharmacyPages.jsx';
import RestoredAdminPages from './pages/admin/RestoredAdminPages.jsx';
import PreviewSession from './pages/customer/PreviewSession.jsx';
import PortalLayout from './layouts/PortalLayout.jsx';
import { portalRoutes } from './routes/portalRoutes.js';
import {
  AboutPage,
  ContactPage,
  ForgotPasswordPage,
  HomePage,
  HowItWorksPage,
  LoginPage,
  NotFoundPage,
  PublicLayout,
  ServicesPage,
  SignUpPage
} from './pages/public/PublicPages.jsx';

import './styles/app.css';
import './App.css';

const portalPages = {
  customer: CustomerPages,
  pharmacy: PharmacyPages,
  admin: RestoredAdminPages
};

function PortalRoute({ page, role }) {
  const Page = portalPages[role];
  const location = useLocation();

  if (!import.meta.env.DEV) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <PortalLayout>
      <Page page={page} />
    </PortalLayout>
  );
}

function AdminDashboard() {
  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Pharmacy Applications', icon: Building2, count: '43' },
    { name: 'Verified Pharmacies', icon: ShieldCheck },
    { name: 'Listings', icon: ClipboardList },
    { name: 'Flagged Listings', icon: AlertTriangle, count: '6' },
    { name: 'Complaints', icon: Flag, count: '15' },
    { name: 'Users', icon: Users },
    { name: 'Settings', icon: Settings }
  ];

  const statistics = [
    { title: 'Total Pharmacies', value: '159', change: '+12%', color: 'blue', icon: Building2 },
    { title: 'Verified Pharmacies', value: '132', change: '+8%', color: 'green', icon: ShieldCheck },
    { title: 'Pending Applications', value: '43', change: '+5%', color: 'yellow', icon: Clock },
    { title: 'Active Complaints', value: '15', change: '-3%', color: 'red', icon: AlertTriangle }
  ];

  const applications = [
    { name: 'HealthPlus Pharmacy', state: 'Lagos State', status: 'Pending', time: '18 mins ago' },
    { name: "Ruth’s Home Pharmacy", state: 'Abuja FCT', status: 'Under review', time: '1 hour ago' },
    { name: 'LifeCare Pharmacy', state: 'Kano State', status: 'Pending', time: '3 hours ago' }
  ];

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✚</div>
          <div>
            <h2>PharmCare</h2>
            <span>Nigeria Limited</span>
          </div>
        </div>

        <nav className="sidebar-menu">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                className={`menu-item ${index === 0 ? 'active' : ''}`}
                key={item.name}
              >
                <Icon size={17} />
                <span>{item.name}</span>
                {item.count && <small>{item.count}</small>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Admin Account</strong>
            <span>Super Administrator</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>Good Morning, Admin</h2>
            <p>Platform Administrator · PharmCare Nigeria Limited</p>
          </div>

          <div className="topbar-actions">
            <button className="notification-button">
              <Bell size={19} />
            </button>
            <div className="profile">
              <div className="profile-avatar">A</div>
              <div>
                <strong>Admin</strong>
                <span>Super Admin</span>
              </div>
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="stats-grid">
            {statistics.map((stat) => {
              const Icon = stat.icon;
              return (
                <div className={`stat-card ${stat.color}`} key={stat.title}>
                  <div className="stat-heading">
                    <span>{stat.title}</span>
                    <Icon size={19} />
                  </div>
                  <div className="stat-bottom">
                    <h2>{stat.value}</h2>
                    <span><TrendingUp size={13} /> {stat.change}</span>
                  </div>
                </div>
              );
            })}
          </section>

          <section className="overview-grid">
            <div className="panel activity-panel">
              <div className="panel-heading">
                <h3>Platform Activity</h3>
                <span>Updated live</span>
              </div>

              <div className="activity-grid">
                <div><span>Recent registrations</span><strong>14</strong></div>
                <div><span>Searches today</span><strong>1,842</strong></div>
                <div><span>Flagged listings</span><strong>6</strong></div>
                <div><span>Open complaints</span><strong>15</strong></div>
              </div>
            </div>

            <div className="panel verification-panel">
              <div className="panel-heading">
                <h3>Average verification time</h3>
                <Clock size={20} />
              </div>
              <h2>2.4 days</h2>
              <span className="positive-change">↓ 0.4d</span>
              <p>Faster than 2.8 days last month</p>
            </div>
          </section>

          <section className="panel applications-panel">
            <div className="panel-heading">
              <div>
                <h3>Recent Pharmacy Applications</h3>
                <p>Latest submissions awaiting review</p>
              </div>
              <button className="view-all">View all <ChevronRight size={15} /></button>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Pharmacy Name</th>
                    <th>State</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((application) => (
                    <tr key={application.name}>
                      <td>{application.name}</td>
                      <td>{application.state}</td>
                      <td>
                        <span className={`status ${application.status === 'Pending' ? 'pending' : 'review'}`}>
                          {application.status}
                        </span>
                      </td>
                      <td>{application.time}</td>
                      <td><button className="review-button">Review</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      {portalRoutes.map(({ path, page, role }) => (
        <Route key={`${role}-${path}`} path={path} element={<PortalRoute page={page} role={role} />} />
      ))}
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="/about-us" element={<AboutPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/contact-us" element={<ContactPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      {import.meta.env.DEV && <Route path="/preview" element={<PreviewSession />} />}
      <Route path="/compare-prices" element={<ComparePrices />} />
      <Route path="/admin" element={<AdminDashboard />} />
    </Routes>
  );
}

export default App;
