
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
const ComparePrices = lazy(() => import('./pages/customer/ComparePrices.jsx'));
const CustomerPages = lazy(() => import('./pages/customer/CustomerPages.jsx'));
const PharmacyPages = lazy(() => import('./pages/pharmacy/PharmacyPages.jsx'));
const RestoredAdminPages = lazy(() => import('./pages/admin/RestoredAdminPages.jsx'));
const PreviewSession = lazy(() => import('./pages/customer/PreviewSession.jsx'));
import PortalLayout from './layouts/PortalLayout.jsx';
import { portalRoutes } from './routes/portalRoutes.js';
import { hasPreviewCustomerSession } from './services/mockApi.js';
const publicPage = (name) => lazy(() => import('./pages/public/PublicPages.jsx').then((module) => ({ default: module[name] })));
const PublicLayout = publicPage('PublicLayout');
const HomePage = publicPage('HomePage');
const AboutPage = publicPage('AboutPage');
const ContactPage = publicPage('ContactPage');
const ForgotPasswordPage = publicPage('ForgotPasswordPage');
const HowItWorksPage = publicPage('HowItWorksPage');
const LoginPage = publicPage('LoginPage');
const NotFoundPage = publicPage('NotFoundPage');
const ServicesPage = publicPage('ServicesPage');
const SignUpPage = publicPage('SignUpPage');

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

  if (import.meta.env.DEV && role === 'customer' && page === 'payment' && !hasPreviewCustomerSession()) {
    return <Navigate to="/login" replace state={{ from: {
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
      state: location.state,
    } }} />;
  }

  if (!import.meta.env.DEV) {
    return <Navigate to="/login" replace state={{
      from: {
        pathname: location.pathname,
        search: location.search,
        hash: location.hash,
        state: location.state,
      },
    }} />;
  }

  return (
    <PortalLayout>
      <Page page={page} />
    </PortalLayout>
  );
}

function App() {
  return (
    <Suspense fallback={<div className="route-loading" role="status" aria-live="polite">Loading PharmCare…</div>}>
    <Routes>
      {portalRoutes.map(({ path, page, role }) => (
        <Route key={`${role}-${path}`} path={path} element={<PortalRoute page={page} role={role} />} />
      ))}
      <Route path="/" element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about-us" element={<AboutPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="how-it-works" element={<HowItWorksPage />} />
        <Route path="contact-us" element={<ContactPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="signup" element={<SignUpPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      {import.meta.env.DEV && <Route path="/preview" element={<PreviewSession />} />}
      <Route path="/compare-prices" element={<ComparePrices />} />
      <Route path="/checkout" element={<Navigate to="/cart" replace />} />
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
    </Suspense>
  );
}

export default App;
