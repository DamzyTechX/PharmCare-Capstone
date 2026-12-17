import { useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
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
  getCountries,
  getCountryCallingCode,
  isValidPhoneNumber,
  parsePhoneNumberFromString
} from 'libphonenumber-js';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { login, registerCustomer, requestPasswordReset } from '../../services/authApi.js';
import './PublicPages.css';

const navigation = [
  { label: 'Home', to: '/', end: true },
  { label: 'About Us', to: '/about-us' },
  { label: 'Services', to: '/services' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Contact Us', to: '/contact-us' }
];

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });
const countries = getCountries()
  .map((isoCode) => ({
    isoCode,
    name: countryNames.of(isoCode),
    dialCode: getCountryCallingCode(isoCode)
  }))
  .filter((country) => country.name && country.name !== country.isoCode)
  .sort((first, second) => first.name.localeCompare(second.name));
const defaultCountry = countries.find((country) => country.isoCode === 'NG') ?? countries[0];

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
  { number: '01', title: 'Search', description: 'Enter the name or brand of the medicine you need.' },
  { number: '02', title: 'Compare', description: 'Review matching pharmacy offers, prices and stock details.' },
  { number: '03', title: 'Choose', description: 'Pick an offer and follow the available pharmacy ordering options.' }
];

export function HomePage() {
  return (
    <main>
      <section className="public-hero">
        <div className="public-hero-inner">
          <div className="public-hero-copy">
            <span className="public-eyebrow"><HeartPulse size={15} /> HEALTHCARE, MADE EASIER</span>
            <h1>Find the medicine you need, with more confidence.</h1>
            <p>PharmCare helps you search medicines, discover pharmacy offers and compare prices in one simple place.</p>
            <div className="public-hero-actions">
              <Link className="public-button" to="/medicines">Explore medicines <ArrowRight size={17} /></Link>
              <Link className="public-button public-button-light" to="/signup">Get started</Link>
            </div>
            <div className="public-hero-note"><ShieldCheck size={16} /> Clear information to help you make informed choices.</div>
          </div>
          <div className="public-hero-art" aria-label="Illustration of medicine and pharmacy offers" role="img">
            <div className="public-art-halo" />
            <div className="public-art-cross"><HeartPulse size={27} /></div>
            <div className="public-art-pill"><Pill size={64} strokeWidth={1.4} /></div>
            <div className="public-art-card public-art-card-top"><span><BadgeCheck size={15} /> Pharmacy offers</span><strong>Compare with clarity</strong></div>
            <div className="public-art-card public-art-card-bottom"><span className="public-art-check"><CheckCircle2 size={15} /></span><span><strong>Find a match</strong><small>Search by name or brand</small></span></div>
            <span className="public-art-dot public-art-dot-one" />
            <span className="public-art-dot public-art-dot-two" />
          </div>
        </div>
      </section>

      <section className="public-trust-strip">
        <div><Search size={19} /><span>Simple medicine search</span></div>
        <div><MapPin size={19} /><span>Pharmacy discovery</span></div>
        <div><BadgeCheck size={19} /><span>Clear offer comparisons</span></div>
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

      <section className="public-journey-section">
        <div className="public-section public-journey-inner">
          <SectionHeading eyebrow="HOW IT WORKS" title="Three steps to get started" description="From your first search to choosing a pharmacy offer, keep the process simple." />
          <div className="public-journey-grid">
            {journey.map((step) => (
              <article className="public-journey-card" key={step.number}>
                <span>{step.number}</span><h3>{step.title}</h3><p>{step.description}</p>
              </article>
            ))}
          </div>
          <Link className="public-text-link" to="/how-it-works">See how PharmCare works <ArrowRight size={16} /></Link>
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
      navigate('/customer');
      return;
    }

    setSubmitting(true);
    try {
      await login({ identifier: identifier.trim(), password, rememberMe });
      setFeedback({ type: 'success', message: 'You are signed in.' });
      setPassword('');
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
          <img className="public-doctor-image" src="/product/doc%202.jpg" alt="Doctor in a white coat with a stethoscope" />
          <div className="public-doctor-caption">
            <span className="public-doctor-caption-icon"><HeartPulse size={17} /></span>
            <div><strong>Care that puts you first.</strong><span>Find support for your health journey.</span></div>
          </div>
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
          <p className="public-auth-switch">New to PharmCare? <Link to="/signup">Create an Account</Link></p>
          <Link className="public-auth-browse" to="/medicines">Continue browsing medicines <ArrowRight size={15} /></Link>
        </section>
      </div>
    </main>
  );
}

export function SignUpPage() {
  const [values, setValues] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    residentialAddress: '',
    countryCode: defaultCountry.isoCode,
    password: '',
    confirmPassword: ''
  });
  const [countryQuery, setCountryQuery] = useState('');
  const [countryOpen, setCountryOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const selectedCountry = countries.find((country) => country.isoCode === values.countryCode) ?? defaultCountry;
  const searchTerm = countryQuery.trim().toLowerCase().replace(/^\+/, '');
  const visibleCountries = countries.filter((country) => (
    !searchTerm
    || country.name.toLowerCase().includes(searchTerm)
    || country.isoCode.toLowerCase().includes(searchTerm)
    || country.dialCode.includes(searchTerm)
  ));

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({
      ...current,
      [field]: '',
      ...(field === 'password' ? { confirmPassword: '' } : {})
    }));
    setFeedback(null);
  };

  const selectCountry = (country) => {
    updateField('countryCode', country.isoCode);
    setCountryQuery('');
    setCountryOpen(false);
  };

  const validate = () => {
    const errors = {};
    if (!values.fullName.trim()) errors.fullName = 'Enter your full name.';
    if (!values.email.trim()) errors.email = 'Enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address.';
    if (!values.phoneNumber.trim()) errors.phoneNumber = 'Enter your phone number.';
    else if (!isValidPhoneNumber(values.phoneNumber.trim(), selectedCountry.isoCode)) errors.phoneNumber = 'Enter a valid phone number for the selected country.';
    if (!values.residentialAddress.trim()) errors.residentialAddress = 'Enter your residential address.';
    if (!values.countryCode) errors.countryCode = 'Choose your country.';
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

    const phone = parsePhoneNumberFromString(values.phoneNumber.trim(), selectedCountry.isoCode);
    if (!phone) {
      setFieldErrors({ phoneNumber: 'Enter a valid phone number for the selected country.' });
      return;
    }

    setSubmitting(true);
    try {
      await registerCustomer({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phoneNumber: phone.number,
        residentialAddress: values.residentialAddress.trim(),
        country: {
          name: selectedCountry.name,
          isoCode: selectedCountry.isoCode,
          callingCode: `+${selectedCountry.dialCode}`
        },
        password: values.password,
        confirmPassword: values.confirmPassword
      });
      setFeedback({ type: 'success', message: 'Your PharmCare account has been created. You can now log in.' });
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
              <span aria-label={`Country calling code +${selectedCountry.dialCode}`}>+{selectedCountry.dialCode}</span>
              <input id="signup-phone" name="phoneNumber" type="tel" inputMode="tel" autoComplete="tel-national" required value={values.phoneNumber} onChange={(event) => updateField('phoneNumber', event.target.value)} aria-invalid={Boolean(fieldErrors.phoneNumber)} aria-describedby={fieldErrors.phoneNumber ? 'signup-phoneNumber-error' : undefined} />
            </div>
            {errorFor('phoneNumber')}
          </div>

          <div className="signup-field signup-country-field">
            <label htmlFor="signup-country">Country</label>
            <div className="signup-country-picker">
              <input
                id="signup-country"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={countryOpen}
                aria-controls="signup-country-options"
                aria-invalid={Boolean(fieldErrors.countryCode)}
                aria-describedby={fieldErrors.countryCode ? 'signup-countryCode-error' : undefined}
                autoComplete="off"
                placeholder="Search countries"
                value={countryOpen ? countryQuery : `${selectedCountry.name} (+${selectedCountry.dialCode})`}
                onFocus={() => { setCountryQuery(''); setCountryOpen(true); }}
                onBlur={() => window.setTimeout(() => setCountryOpen(false), 120)}
                onChange={(event) => { setCountryQuery(event.target.value); setCountryOpen(true); }}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setCountryOpen(false);
                  if (event.key === 'Enter' && countryOpen && visibleCountries[0]) {
                    event.preventDefault();
                    selectCountry(visibleCountries[0]);
                  }
                }}
              />
              <ChevronDown size={17} aria-hidden="true" />
              {countryOpen && (
                <div className="signup-country-options" id="signup-country-options" role="listbox" aria-label="Countries">
                  {visibleCountries.length
                    ? visibleCountries.map((country) => (
                      <button
                        className="signup-country-option"
                        type="button"
                        role="option"
                        aria-selected={country.isoCode === selectedCountry.isoCode}
                        key={country.isoCode}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => selectCountry(country)}
                      >
                        <span>{country.name}</span><span>+{country.dialCode}</span>
                      </button>
                    ))
                    : <p className="signup-country-empty">No countries match your search.</p>}
                </div>
              )}
            </div>
            {errorFor('countryCode')}
          </div>

          <div className="signup-field signup-address-field">
            <label htmlFor="signup-address">Residential Address</label>
            <textarea id="signup-address" name="residentialAddress" autoComplete="street-address" rows="2" required maxLength={300} value={values.residentialAddress} onChange={(event) => updateField('residentialAddress', event.target.value)} aria-invalid={Boolean(fieldErrors.residentialAddress)} aria-describedby={fieldErrors.residentialAddress ? 'signup-residentialAddress-error' : undefined} />
            {errorFor('residentialAddress')}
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
              {feedback.type === 'success' && <> <Link to="/login">Log in</Link></>}
            </div>
          )}

          <button className="public-button public-button-full signup-submit" type="submit" disabled={submitting}>
            {submitting && <span className="public-auth-spinner" aria-hidden="true" />}
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="public-auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
        <Link className="public-auth-browse" to="/medicines">Continue browsing medicines <ArrowRight size={15} /></Link>
      </section>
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
