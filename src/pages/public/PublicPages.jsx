import { useState } from 'react';
import {
  ArrowRight,
  ArrowLeftRight,
  BadgeCheck,
  Eye,
  EyeOff,
  HeartPulse,
  Mail,
  MapPin,
  Menu,
  Pill,
  Search,
  ShieldCheck,
  ShoppingCart,
  Stethoscope,
  X
} from 'lucide-react';
import {
  getCountryCallingCode,
  isValidPhoneNumber,
  parsePhoneNumberFromString
} from 'libphonenumber-js';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { login, registerCustomer, requestPasswordReset } from '../../services/authApi.js';
import { saveCustomerProfile, setPreviewCustomerSession } from '../../services/mockApi.js';
import DeliveryLocationPicker from '../customer/DeliveryLocationPicker.jsx';
import { isInNigeria, NIGERIAN_STATES } from '../../utils/geo.js';
import './PublicPages.css';

const navigation = [
  { label: 'Home', to: '/', end: true },
  { label: 'About Us', to: '/about-us' },
  { label: 'Services', to: '/services' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Contact Us', to: '/contact-us' }
];

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });
const defaultCountry = { isoCode: 'NG', name: countryNames.of('NG'), dialCode: getCountryCallingCode('NG') };

function Brand({ footer = false }) {
  return (
    <Link className={`public-brand${footer ? ' public-brand-footer' : ''}`} to="/" aria-label="PharmCare home">
      <span className="public-brand-mark" aria-hidden="true">✚</span>
      <span>PharmCare<span className="public-brand-tagline">Healthcare, made easier</span></span>
    </Link>
  );
}

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="public-site">
      <header className="public-header">
        <div className="public-header-inner">
          <Brand />
          <button
            className="public-menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="public-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav id="public-navigation" className={`public-nav${menuOpen ? ' public-nav-open' : ''}`} aria-label="Main navigation">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `public-nav-link${isActive ? ' public-nav-link-active' : ''}`}
                onClick={closeMenu}
              >
                {item.label}
              </NavLink>
            ))}
            <div className="public-nav-actions">
              <Link className="public-login-link" to="/login" onClick={closeMenu}>Log in</Link>
              <Link className="public-button public-button-small" to="/signup" onClick={closeMenu}>Get started</Link>
            </div>
          </nav>
        </div>
      </header>

      <Outlet />

      <footer className="public-footer">
        <div className="public-footer-inner">
          <div className="public-footer-main">
            <Brand footer />
            <p>Helping you find medicine information and pharmacy offers with more confidence.</p>
          </div>
          <div className="public-footer-links">
            <strong>Explore</strong>
            <Link to="/services">Our services</Link>
            <Link to="/how-it-works">How it works</Link>
            <Link to="/compare-prices">Compare prices</Link>
          </div>
          <div className="public-footer-links">
            <strong>PharmCare</strong>
            <Link to="/about-us">About us</Link>
            <Link to="/contact-us">Contact us</Link>
            <Link to="/signup">Create an account</Link>
          </div>
        </div>
        <div className="public-footer-bottom">
          <span>© PharmCare</span>
          <span>Always confirm medicine and availability details with a licensed pharmacy.</span>
        </div>
      </footer>
    </div>
  );
}

function PageIntro({ eyebrow, title, description }) {
  return (
    <section className="public-page-intro">
      <span className="public-eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  );
}

function SectionHeading({ eyebrow, title, description, centered = false }) {
  return (
    <div className={`public-section-heading${centered ? ' public-section-heading-centered' : ''}`}>
      <span className="public-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

const services = [
  {
    icon: Search,
    title: 'Search medicines',
    description: 'Look up a medicine by name or brand and review matching product details.'
  },
  {
    icon: MapPin,
    title: 'Discover pharmacies',
    description: 'Explore pharmacy listings and the location details available for each offer.'
  },
  {
    icon: BadgeCheck,
    title: 'Compare prices',
    description: 'Compare offers for the same strength and pack size, with availability details.'
  },
  {
    icon: ShoppingCart,
    title: 'Choose how to order',
    description: 'Select an offer and continue with the ordering options supported by that pharmacy.'
  }
];

const journey = [
  { number: '01', title: 'Search for Medicines', description: 'Find the medicine you need using the PharmCare marketplace.', icon: Search, to: '/medicines' },
  { number: '02', title: 'Compare Pharmacy Prices', description: 'Explore available offers and compare prices from different pharmacies.', icon: ShieldCheck, to: '/compare-prices' },
  { number: '03', title: 'Choose Your Pharmacy', description: 'Review pharmacy information and select a suitable offer.', icon: MapPin, to: '/pharmacies' },
  { number: '04', title: 'Get Your Medicine', description: 'Follow the available pharmacy contact, ordering or collection process.', icon: Pill, to: '/pharmacies' }
];

export function HomePage() {
  return (
    <main>
      <section className="public-hero">
        <div className="public-hero-inner">
          <div className="public-hero-copy">
            <span className="public-eyebrow"><HeartPulse size={15} /> HEALTHCARE, MADE EASIER</span>
            <h1>Find the Right Medicine at the Right Price.</h1>
            <p>Discover trusted pharmacies, compare medicine prices and make informed healthcare choices with PharmCare.</p>
            <div className="public-hero-actions">
              <Link className="public-button public-hero-primary" to="/medicines">Explore Medicines <ArrowRight size={17} /></Link>
              <Link className="public-button public-hero-secondary" to="/pharmacies">Find Pharmacies <MapPin size={17} /></Link>
            </div>
          </div>
          <div className="public-hero-art">
            <img className="home-hero-image" src="/product/doc%202.jpg" alt="Doctor in a white coat ready to help patients" />
          </div>
        </div>
      </section>

      <section className="public-about-home" aria-labelledby="public-about-home-title">
        <div className="public-about-home-inner">
          <div className="public-about-home-copy">
            <span className="public-eyebrow">ABOUT PHARMCARE</span>
            <h2 id="public-about-home-title">Making Healthcare Access Simpler and Smarter.</h2>
            <p>PharmCare is a healthcare technology platform designed to help people discover medicines, compare prices across pharmacies, and access reliable pharmacy information conveniently.</p>
          </div>
          <div className="public-about-benefits">
            <article className="public-about-benefit">
              <span className="public-about-benefit-icon"><Search size={21} aria-hidden="true" /></span>
              <h3>Easy Medicine Discovery</h3>
              <p>Explore medicine information in one place.</p>
            </article>
            <article className="public-about-benefit">
              <span className="public-about-benefit-icon"><ArrowRight size={21} aria-hidden="true" /></span>
              <h3>Transparent Price Comparisons</h3>
              <p>Review available prices side by side.</p>
            </article>
            <article className="public-about-benefit">
              <span className="public-about-benefit-icon"><BadgeCheck size={21} aria-hidden="true" /></span>
              <h3>Trusted Pharmacy Connections</h3>
              <p>Find pharmacy information and available offers.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="public-journey-section" aria-labelledby="public-journey-title">
        <div className="public-section public-journey-inner">
          <div className="public-section-heading">
            <span className="public-eyebrow">HOW IT WORKS</span>
            <h2 id="public-journey-title">How PharmCare Works</h2>
            <p>Getting the medicine you need has never been easier.</p>
          </div>
          <div className="public-journey-grid">
            {journey.map(({ number, title, description, icon: Icon, to }) => (
              <Link className="public-journey-card" key={number} to={to} aria-label={`${title}: ${description}`}>
                <span className="public-journey-step-number">{number}</span>
                <span className="public-journey-card-icon"><Icon size={21} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="public-trust-strip">
        <div><BadgeCheck size={19} /><span>Verified Pharmacy Listings</span></div>
        <div><ShieldCheck size={19} /><span>Clear Price Comparisons</span></div>
        <div><HeartPulse size={19} /><span>Convenient Healthcare Access</span></div>
      </section>

      <section className="public-section public-services-preview">
        <SectionHeading eyebrow="WHAT YOU CAN DO" title="A simpler way to find pharmacy offers" description="Useful tools to help you explore medicine options and make informed decisions." centered />
        <div className="public-service-grid">
          {services.map(({ icon: Icon, title, description }) => (
            <article className="public-service-card" key={title}>
              <span className="public-card-icon"><Icon size={21} /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <div className="public-section-action"><Link className="public-text-link" to="/services">Explore all services <ArrowRight size={16} /></Link></div>
      </section>

      <section className="public-why-section" aria-labelledby="public-why-title">
        <div className="public-section">
          <div className="public-section-heading public-section-heading-centered">
            <span className="public-eyebrow">WHY PHARMCARE</span>
            <h2 id="public-why-title">Why Choose PharmCare?</h2>
            <p>A smarter and more convenient way to discover medicines and pharmacies.</p>
          </div>
          <div className="public-why-grid">
            <article className="public-why-card">
              <span className="public-why-icon"><ShieldCheck size={22} aria-hidden="true" /></span>
              <h3>Verified Pharmacy Listings</h3>
              <p>Discover pharmacy listings with verification information.</p>
            </article>
            <article className="public-why-card">
              <span className="public-why-icon"><ArrowLeftRight size={22} aria-hidden="true" /></span>
              <h3>Transparent Price Comparisons</h3>
              <p>Compare available medicine prices across pharmacies.</p>
            </article>
            <article className="public-why-card">
              <span className="public-why-icon"><Search size={22} aria-hidden="true" /></span>
              <h3>Easy Medicine Discovery</h3>
              <p>Find medicines and explore relevant product information.</p>
            </article>
            <article className="public-why-card">
              <span className="public-why-icon"><MapPin size={22} aria-hidden="true" /></span>
              <h3>Convenient Access</h3>
              <p>Access pharmacy information and available contact or ordering options.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="public-cta-section">
        <div><span className="public-eyebrow">YOUR NEXT SEARCH STARTS HERE</span><h2>Find a medicine and compare available offers.</h2><p>Search our comparison experience to explore matching products and pharmacy listings.</p></div>
        <Link className="public-button" to="/compare-prices">Compare prices <ArrowRight size={17} /></Link>
      </section>
    </main>
  );
}

export function AboutPage() {
  return (
    <main className="public-content">
      <PageIntro eyebrow="ABOUT PHARMCARE" title="Making medicine access easier to navigate." description="We bring medicine search and pharmacy offers together in one clear, approachable experience." />
      <section className="public-value-grid">
        <article className="public-value-card">
          <span className="public-card-icon"><HeartPulse size={22} /></span>
          <span className="public-eyebrow">OUR MISSION</span>
          <h2>Help people make informed choices.</h2>
          <p>We aim to make it easier for people to find medicine information, discover pharmacy offers and compare options with confidence.</p>
        </article>
        <article className="public-value-card public-value-card-accent">
          <span className="public-card-icon"><Stethoscope size={22} /></span>
          <span className="public-eyebrow">OUR VISION</span>
          <h2>A more connected pharmacy experience.</h2>
          <p>We envision a future where people can navigate medicine access with clear information and a stronger connection to pharmacies.</p>
        </article>
      </section>
      <section className="public-story-card"><span className="public-eyebrow">OUR STORY</span><h2>Bringing medicine search and pharmacy offers into one place.</h2><p>PharmCare was created to make it easier to explore medicine information, compare available prices and discover pharmacies. We bring these steps together in a straightforward experience for customers and pharmacy partners.</p></section>
      <SectionHeading eyebrow="OUR VALUES" title="Clear information. Trusted connections." description="We support informed choices through clarity, accessibility and responsible pharmacy partnerships." centered />
      <section className="public-values-row"><article><h3>Clarity</h3><p>Present useful medicine and offer details in an understandable way.</p></article><article><h3>Trust</h3><p>Help customers connect with pharmacy listings and verify details directly.</p></article><article><h3>Access</h3><p>Make it easier to discover options across participating pharmacies.</p></article></section>
      <section className="public-inline-cta">
        <div><h2>Explore PharmCare</h2><p>See how search, pharmacy discovery and price comparison work together.</p></div>
        <Link className="public-button" to="/services">Explore services <ArrowRight size={16} /></Link>
      </section>
    </main>
  );
}

export function ServicesPage() {
  return (
    <main className="public-content">
      <PageIntro eyebrow="OUR SERVICES" title="Helpful tools for your pharmacy search." description="Search for medicines, review pharmacy offers and compare available options in one place." />
      <section className="public-service-list">
        {services.map(({ icon: Icon, title, description }, index) => (
          <article className="public-service-row" key={title}>
            <span className="public-service-row-icon"><Icon size={22} /></span>
            <div><span className="public-eyebrow">0{index + 1}</span><h2>{title}</h2><p>{description}</p></div>
          </article>
        ))}
      </section>
      <section className="public-partner-card"><span className="public-eyebrow">FOR PHARMACIES</span><h2>Build a stronger connection with customers.</h2><p>PharmCare supports pharmacy discovery and partnerships by bringing pharmacy listings and medicine offers together.</p><Link className="public-button" to="/contact-us">Ask about partnerships <ArrowRight size={16} /></Link></section>
      <p className="public-disclaimer">Offer information depends on the data supplied by participating pharmacies. Confirm current price, stock and medicine suitability with a licensed pharmacy or health professional.</p>
      <div className="public-centered-action"><Link className="public-button" to="/medicines">Search medicines <ArrowRight size={16} /></Link></div>
    </main>
  );
}

export function HowItWorksPage() {
  return (
    <main className="public-content">
      <PageIntro eyebrow="HOW IT WORKS" title="From search to pharmacy offer, in a few steps." description="Use PharmCare to explore medicine listings and compare available pharmacy offers." />
      <section className="public-how-steps">
        {journey.map((step, index) => (
          <article className="public-how-step" key={step.number}>
            <span className="public-how-number">{step.number}</span>
            <div><h2>{step.title} for what you need</h2><p>{step.description}</p>{index === 1 && <p>Check that the medicine strength, form and pack size match before comparing prices.</p>}</div>
          </article>
        ))}
      </section>
      <section className="public-note-card"><ShieldCheck size={22} /><p>PharmCare does not replace professional medical advice. Confirm medicine suitability and offer details directly with a licensed pharmacy.</p></section>
      <div className="public-centered-action"><Link className="public-button" to="/medicines">Start a medicine search <ArrowRight size={16} /></Link></div>
    </main>
  );
}

export function ContactPage() {
  const contactEmail = import.meta.env.VITE_PHARMCARE_CONTACT_EMAIL?.trim();
  const [notice, setNotice] = useState('');
  const [noticeType, setNoticeType] = useState('error');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!contactEmail) {
      setNoticeType('error');
      setNotice('Message delivery is not configured yet. Please try again later.');
      return;
    }

    const formData = new FormData(event.currentTarget);
    const subject = encodeURIComponent(`PharmCare enquiry: ${formData.get('subject')}`);
    const body = encodeURIComponent(
      `Name: ${formData.get('name')}\nEmail: ${formData.get('email')}\n\n${formData.get('message')}`
    );
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    setNoticeType('success');
    setNotice('Your email app is opening with your message. Send it there to complete delivery.');
  };

  return (
    <main className="public-content">
      <PageIntro eyebrow="CONTACT US" title="We’re here to help." description="Send a question or feedback about using PharmCare. Complete the form and we’ll prepare your message." />
      <div className="public-contact-layout">
        <section className="public-contact-info">
          <span className="public-card-icon"><Mail size={21} /></span>
          <h2>Get in touch</h2>
          <p>Use the form to share a question, suggestion or issue with the PharmCare team.</p>
          <div className="public-contact-detail"><ShieldCheck size={17} /><span>For medicine advice, contact a licensed healthcare professional.</span></div>
          {contactEmail && <a className="public-contact-email" href={`mailto:${contactEmail}`}>{contactEmail}</a>}
        </section>
        <form className="public-form public-contact-form" onSubmit={handleSubmit}>
          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" name="name" autoComplete="name" required maxLength={100} />
          <label htmlFor="contact-email">Email address</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} />
          <label htmlFor="contact-subject">Subject</label>
          <input id="contact-subject" name="subject" required maxLength={120} />
          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" rows="5" required maxLength={3000} />
          <button className="public-button" type="submit">Prepare message <ArrowRight size={16} /></button>
          {notice && <p className={`public-form-notice public-form-notice-${noticeType}`} role="status">{notice}</p>}
        </form>
      </div>
    </main>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);
    if (!identifier.trim() || !password) {
      setFeedback({ type: 'error', message: 'Enter your email address or phone number and password.' });
      return;
    }

    if (import.meta.env.DEV) {
      setPassword('');
      setPreviewCustomerSession(true);
      const returnTo = location.state?.from;
      navigate(returnTo?.pathname ? `${returnTo.pathname}${returnTo.search || ''}${returnTo.hash || ''}` : '/customer', {
        replace: true,
        state: returnTo?.state,
      });
      return;
    }

    setSubmitting(true);
    try {
      await login({ identifier: identifier.trim(), password, rememberMe });
      const returnTo = location.state?.from;
      navigate(returnTo?.pathname ? `${returnTo.pathname}${returnTo.search || ''}${returnTo.hash || ''}` : '/customer', {
        replace: true,
        state: returnTo?.state,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Sign in could not be completed. Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="public-auth-wrap public-login-wrap">
      <div className="public-login-layout">
        <aside className="public-login-visual">
          <div className="public-login-brand"><Link className="public-login-brand-lockup" to="/"><span className="public-login-brand-icon"><Pill size={19} /></span><span>pharm<span>care</span><small>CARE, CLOSER</small></span></Link></div>
          <img className="public-doctor-image" src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=85" alt="Healthcare team supporting a patient" />
          <div className="public-login-brand-copy"><span>TRUSTED CARE, NEARBY</span><h2>Better access to the care around you.</h2><p>Thoughtful tools for finding medicine and getting to know your local pharmacy.</p></div>
          <div className="public-doctor-caption"><span className="public-doctor-caption-icon"><HeartPulse size={17} /></span><div><strong>Closer to the care you need</strong></div></div>
        </aside>

        <section className="public-auth-card public-login-card">
          <span className="public-card-icon"><HeartPulse size={22} /></span>
          <span className="public-eyebrow">WELCOME BACK</span>
          <h1>Welcome Back to PharmCare</h1>
          <p>Your health journey deserves better care. Sign in to continue.</p>
          <form className="public-form public-login-form" noValidate onSubmit={handleSubmit}>
            <div className="signup-field">
              <label htmlFor="login-identifier">Email Address or Phone Number</label>
              <input id="login-identifier" name="identifier" type="text" autoComplete="username" required value={identifier} onChange={(event) => { setIdentifier(event.target.value); setFeedback(null); }} />
            </div>
            <div className="signup-field">
              <label htmlFor="login-password">Password</label>
              <PasswordInput
                id="login-password"
                name="password"
                visibilityLabel="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => { setPassword(event.target.value); setFeedback(null); }}
              />
            </div>
            <div className="public-login-options">
              <label className="public-remember-label">
                <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>
            {feedback && <p className={`public-form-notice public-form-notice-${feedback.type}`} role={feedback.type === 'error' ? 'alert' : 'status'}>{feedback.message}</p>}
            <button className="public-button public-button-full public-login-submit" type="submit" disabled={submitting}>
              {submitting && <span className="public-auth-spinner" aria-hidden="true" />}
              {submitting ? 'Signing in…' : 'Log In'}
            </button>
          </form>
          <p className="public-auth-switch">New to PharmCare? <Link to="/signup" state={location.state}>Create an Account</Link></p>
          <Link className="public-auth-browse" to="/medicines">Continue browsing medicines <ArrowRight size={15} /></Link>
        </section>
      </div>
    </main>
  );
}

export function SignUpPage() {
  const location = useLocation();
  const [values, setValues] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    streetAddress: '',
    state: '',
    city: '',
    neighborhood: '',
    deliveryInstructions: '',
    password: '',
    confirmPassword: ''
  });
  const [deliveryLocation, setDeliveryLocation] = useState(null);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({
      ...current,
      [field]: '',
      ...(field === 'password' ? { confirmPassword: '' } : {})
    }));
    if (field === 'streetAddress' || field === 'state' || field === 'city' || field === 'neighborhood') {
      setDeliveryLocation(null);
    }
    setFeedback(null);
  };

  const validate = () => {
    const errors = {};
    if (!values.fullName.trim()) errors.fullName = 'Enter your full name.';
    if (!values.email.trim()) errors.email = 'Enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address.';
    if (!values.phoneNumber.trim()) errors.phoneNumber = 'Enter your phone number.';
    else if (!isValidPhoneNumber(values.phoneNumber.trim(), 'NG')) errors.phoneNumber = 'Enter a valid Nigerian phone number.';
    if (!values.streetAddress.trim()) errors.streetAddress = 'Enter your street address in Nigeria.';
    if (!NIGERIAN_STATES.includes(values.state)) errors.state = 'Select a Nigerian state.';
    if (!values.city.trim()) errors.city = 'Enter your city or town.';
    if (!values.neighborhood.trim()) errors.neighborhood = 'Enter your area or Local Government Area.';
    if (deliveryLocation && !isInNigeria(deliveryLocation)) errors.deliveryLocation = 'Choose a verified map point inside Nigeria.';
    if (!values.password) errors.password = 'Create a password.';
    else if (values.password.length < 8) errors.password = 'Use at least 8 characters.';
    if (!values.confirmPassword) errors.confirmPassword = 'Confirm your password.';
    else if (values.password !== values.confirmPassword) errors.confirmPassword = 'Passwords do not match.';
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    const phone = parsePhoneNumberFromString(values.phoneNumber.trim(), 'NG');
    if (!phone) {
      setFieldErrors({ phoneNumber: 'Enter a valid Nigerian phone number.' });
      return;
    }

    setSubmitting(true);
    try {
      const registration = {
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phoneNumber: phone.number,
        residentialAddress: values.streetAddress.trim(),
        streetAddress: values.streetAddress.trim(),
        state: values.state,
        city: values.city.trim(),
        neighborhood: values.neighborhood.trim(),
        deliveryInstructions: values.deliveryInstructions.trim(),
        deliveryLocation,
        country: {
          name: 'Nigeria',
          isoCode: 'NG',
          callingCode: `+${defaultCountry.dialCode}`
        },
        password: values.password,
        confirmPassword: values.confirmPassword
      };
      if (!import.meta.env.DEV) await registerCustomer(registration);
      const [firstName, ...lastName] = values.fullName.trim().split(/\s+/);
      saveCustomerProfile({
        firstName,
        lastName: lastName.join(' '),
        email: values.email.trim(),
        phone: phone.number,
        country: 'Nigeria',
        streetAddress: values.streetAddress.trim(),
        state: values.state,
        city: values.city.trim(),
        neighborhood: values.neighborhood.trim(),
        deliveryInstructions: values.deliveryInstructions.trim(),
        deliveryLatitude: deliveryLocation?.latitude ?? '',
        deliveryLongitude: deliveryLocation?.longitude ?? '',
      });
      setFeedback({
        type: 'success',
        message: import.meta.env.DEV
          ? 'Your delivery profile was saved in this browser only. Account creation requires the authentication backend.'
          : 'Your PharmCare account has been created. You can now log in.'
      });
      setValues((current) => ({ ...current, password: '', confirmPassword: '' }));
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Registration could not be completed. Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const errorFor = (field) => fieldErrors[field]
    ? <span className="signup-field-error" id={`signup-${field}-error`} role="alert">{fieldErrors[field]}</span>
    : null;

  return (
    <main className="public-auth-wrap public-signup-wrap">
      <section className="public-auth-card public-signup-card">
        <div className="public-signup-heading">
          <span className="public-card-icon"><HeartPulse size={22} /></span>
          <span className="public-eyebrow">JOIN PHARMCARE</span>
          <h1>Create your account</h1>
          <p>Set up your details to get started with PharmCare.</p>
        </div>

        <form className="public-form public-signup-form" noValidate onSubmit={handleSubmit}>
          <div className="signup-field">
            <label htmlFor="signup-full-name">Full Name</label>
            <input id="signup-full-name" name="fullName" autoComplete="name" required maxLength={100} value={values.fullName} onChange={(event) => updateField('fullName', event.target.value)} aria-invalid={Boolean(fieldErrors.fullName)} aria-describedby={fieldErrors.fullName ? 'signup-fullName-error' : undefined} />
            {errorFor('fullName')}
          </div>

          <div className="signup-field">
            <label htmlFor="signup-email">Email Address</label>
            <input id="signup-email" name="email" type="email" autoComplete="email" required maxLength={254} value={values.email} onChange={(event) => updateField('email', event.target.value)} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'signup-email-error' : undefined} />
            {errorFor('email')}
          </div>

          <div className="signup-field">
            <label htmlFor="signup-phone">Phone Number</label>
            <div className="signup-phone-input">
              <span aria-label={`Country calling code +${defaultCountry.dialCode}`}>+{defaultCountry.dialCode}</span>
              <input id="signup-phone" name="phoneNumber" type="tel" inputMode="tel" autoComplete="tel-national" required value={values.phoneNumber} onChange={(event) => updateField('phoneNumber', event.target.value)} aria-invalid={Boolean(fieldErrors.phoneNumber)} aria-describedby={fieldErrors.phoneNumber ? 'signup-phoneNumber-error' : undefined} />
            </div>
            {errorFor('phoneNumber')}
          </div>

          <div className="signup-field signup-country-field">
            <label htmlFor="signup-country">Country</label>
            <input id="signup-country" name="country" value="Nigeria" readOnly />
          </div>

          <div className="signup-field signup-address-field">
            <label htmlFor="signup-address">Street Address</label>
            <input id="signup-address" name="streetAddress" autoComplete="street-address" required maxLength={300} value={values.streetAddress} onChange={(event) => updateField('streetAddress', event.target.value)} aria-invalid={Boolean(fieldErrors.streetAddress)} aria-describedby={fieldErrors.streetAddress ? 'signup-streetAddress-error' : undefined} />
            {errorFor('streetAddress')}
          </div>

          <div className="signup-field">
            <label htmlFor="signup-state">Nigerian State</label>
            <select id="signup-state" name="state" required value={values.state} onChange={(event) => updateField('state', event.target.value)} aria-invalid={Boolean(fieldErrors.state)} aria-describedby={fieldErrors.state ? 'signup-state-error' : undefined}>
              <option value="">Select a state</option>
              {NIGERIAN_STATES.map((state) => <option key={state} value={state}>{state}</option>)}
            </select>
            {errorFor('state')}
          </div>

          <div className="signup-field">
            <label htmlFor="signup-city">City</label>
            <input id="signup-city" name="city" autoComplete="address-level2" required maxLength={100} value={values.city} onChange={(event) => updateField('city', event.target.value)} aria-invalid={Boolean(fieldErrors.city)} aria-describedby={fieldErrors.city ? 'signup-city-error' : undefined} />
            {errorFor('city')}
          </div>

          <div className="signup-field">
            <label htmlFor="signup-neighborhood">Area / LGA</label>
            <input id="signup-neighborhood" name="neighborhood" required maxLength={120} value={values.neighborhood} onChange={(event) => updateField('neighborhood', event.target.value)} aria-invalid={Boolean(fieldErrors.neighborhood)} aria-describedby={fieldErrors.neighborhood ? 'signup-neighborhood-error' : undefined} />
            {errorFor('neighborhood')}
          </div>

          <div className="signup-field signup-address-field">
            <label htmlFor="signup-map-button">Delivery location on map (optional)</label>
            <button id="signup-map-button" type="button" className="button secondary signup-map-button" onClick={() => setLocationPickerOpen(true)}>Choose a Nigeria-only map location</button>
            {deliveryLocation && <small className="signup-map-selected">Nigeria location verified: {deliveryLocation.latitude.toFixed(5)}, {deliveryLocation.longitude.toFixed(5)}</small>}
            {fieldErrors.deliveryLocation && <span className="signup-field-error" role="alert">{fieldErrors.deliveryLocation}</span>}
            <small>Map locations are verified inside Nigeria. You can enter the address manually if the map is unavailable.</small>
          </div>

          <div className="signup-field signup-address-field">
            <label htmlFor="signup-delivery-instructions">Additional delivery instructions (optional)</label>
            <textarea id="signup-delivery-instructions" name="deliveryInstructions" rows="2" maxLength={500} value={values.deliveryInstructions} onChange={(event) => updateField('deliveryInstructions', event.target.value)} />
          </div>

          <div className="signup-field">
            <label htmlFor="signup-password">Password</label>
            <PasswordInput
              id="signup-password"
              name="password"
              autoComplete="new-password"
              value={values.password}
              onChange={(event) => updateField('password', event.target.value)}
              ariaInvalid={Boolean(fieldErrors.password)}
              ariaDescribedBy={fieldErrors.password ? 'signup-password-error' : undefined}
              minLength="8"
            />
            {errorFor('password')}
          </div>

          <div className="signup-field">
            <label htmlFor="signup-confirm-password">Confirm Password</label>
            <PasswordInput
              id="signup-confirm-password"
              name="confirmPassword"
              visibilityLabel="confirm password"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={(event) => updateField('confirmPassword', event.target.value)}
              ariaInvalid={Boolean(fieldErrors.confirmPassword)}
              ariaDescribedBy={fieldErrors.confirmPassword ? 'signup-confirmPassword-error' : undefined}
            />
            {errorFor('confirmPassword')}
          </div>

          {feedback && (
            <div className={`public-form-notice public-form-notice-${feedback.type}`} role={feedback.type === 'error' ? 'alert' : 'status'}>
              {feedback.message}
              {feedback.type === 'success' && <> <Link to="/login" state={location.state}>Log in</Link></>}
            </div>
          )}

          <button className="public-button public-button-full signup-submit" type="submit" disabled={submitting}>
            {submitting && <span className="public-auth-spinner" aria-hidden="true" />}
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="public-auth-switch">Already have an account? <Link to="/login" state={location.state}>Log in</Link></p>
        <Link className="public-auth-browse" to="/medicines">Continue browsing medicines <ArrowRight size={15} /></Link>
      </section>
      {locationPickerOpen && <DeliveryLocationPicker initialLocation={deliveryLocation} initialAddress={values.streetAddress} onSelect={(selected) => {
        setDeliveryLocation({ latitude: selected.latitude, longitude: selected.longitude });
        if (selected.address) updateField('streetAddress', selected.address);
        setFieldErrors((current) => ({ ...current, deliveryLocation: '' }));
      }} onClose={() => setLocationPickerOpen(false)} />}
    </main>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setEmailError('');
    setFeedback(null);
    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      setEmailError('Enter your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setEmailError('Enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await requestPasswordReset({ email: normalizedEmail });
      setFeedback({ type: 'success', message: 'If that email is registered, recovery instructions will be sent.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Password recovery could not be completed. Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="public-auth-wrap public-forgot-wrap">
      <section className="public-auth-card public-forgot-card">
        <span className="public-card-icon"><Mail size={21} /></span>
        <span className="public-eyebrow">ACCOUNT RECOVERY</span>
        <h1>Forgot your password?</h1>
        <p>Enter the email address associated with your account to request recovery instructions.</p>
        <form className="public-form public-forgot-form" noValidate onSubmit={handleSubmit}>
          <div className="signup-field">
            <label htmlFor="forgot-email">Email Address</label>
            <input
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'forgot-email-error' : undefined}
              onChange={(event) => { setEmail(event.target.value); setEmailError(''); setFeedback(null); }}
            />
            {emailError && <span className="signup-field-error" id="forgot-email-error" role="alert">{emailError}</span>}
          </div>
          {feedback && <p className={`public-form-notice public-form-notice-${feedback.type}`} role={feedback.type === 'error' ? 'alert' : 'status'}>{feedback.message}</p>}
          <button className="public-button public-button-full public-login-submit" type="submit" disabled={submitting}>
            {submitting && <span className="public-auth-spinner" aria-hidden="true" />}
            {submitting ? 'Sending request…' : 'Submit'}
          </button>
        </form>
        <Link className="public-auth-browse public-forgot-back" to="/login">← Back to Login</Link>
      </section>
    </main>
  );
}

function PasswordInput({
  id,
  name,
  visibilityLabel = 'password',
  autoComplete,
  value,
  onChange,
  ariaInvalid = false,
  ariaDescribedBy,
  minLength
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="signup-password-input auth-password-input">
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        required
        minLength={minLength}
        value={value}
        onChange={onChange}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
      />
      <button type="button" aria-label={`${visible ? 'Hide' : 'Show'} ${visibilityLabel}`} aria-pressed={visible} onClick={() => setVisible((current) => !current)}>
        {visible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
      </button>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <main className="public-content public-not-found">
      <span className="public-eyebrow">PAGE NOT FOUND</span>
      <h1>We can’t find that page.</h1>
      <p>Try returning to the PharmCare home page or explore medicine offers.</p>
      <div className="public-hero-actions">
        <Link className="public-button" to="/">Go to home <ArrowRight size={16} /></Link>
        <Link className="public-button public-button-light" to="/compare-prices">Compare prices</Link>
      </div>
    </main>
  );
}
