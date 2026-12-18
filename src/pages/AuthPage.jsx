import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, HeartPulse, Pill, ShieldCheck } from 'lucide-react'
import { addRegistrationRequest, clearDemoOtp, createDemoOtp, createDemoSession, getDemoOtpChallenge, saveDemoPassword, verifyDemoOtp } from '../services/mockApi.js'

const copy = {
  login: { title: 'Welcome back', text: 'Sign in to find trusted local care.', button: 'Sign in', submit: 'Continue to PharmCare' },
  signup: { title: 'Care starts here', text: 'Create your free account to compare local medicine prices.', button: 'Create account', submit: 'Create account' },
  forgot: { title: 'Reset your password', text: 'Enter the email linked to your account and we’ll send a verification code.', button: 'Send code', submit: 'Send verification code' },
  otp: { title: 'Check your inbox', text: 'Enter the 6-digit code we sent to jamie.rivera@email.com.', button: 'Verify code', submit: 'Verify and continue' },
  reset: { title: 'Choose a new password', text: 'Create a new password for your PharmCare account.', button: 'Save password', submit: 'Save new password' },
  'pharmacy-login': { title: 'Your pharmacy, connected', text: 'Sign in to manage your listing and inventory.', button: 'Sign in to portal', submit: 'Sign in to portal' },
  'pharmacy-register': { title: 'Join the care network', text: 'Register your pharmacy to connect with local customers.', button: 'Submit registration', submit: 'Submit for verification' },
  'admin-login': { title: 'Admin sign in', text: 'Access the PharmCare operations console.', button: 'Sign in securely', submit: 'Sign in securely' },
}

export default function AuthPage({ page }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [notice, setNotice] = useState('')
  const [step, setStep] = useState(0)
  const isSplash = page === 'splash'
  const isWelcome = page === 'welcome'
  const isRegister = page === 'pharmacy-register'
  const isPharmacyAuth = page === 'pharmacy-login' || page === 'pharmacy-register'
  const isOtp = page === 'otp'
  const auth = copy[page] ?? copy.login

  useEffect(() => {
    if (isOtp && !location.state?.purpose) navigate('/login', { replace: true })
    if (page === 'reset' && !location.state?.email) navigate('/forgot-password', { replace: true })
  }, [isOtp, location.state, navigate, page])

  function submit(event) {
    event.preventDefault()
    if (page === 'reset') {
      const password = event.currentTarget.elements.namedItem('newPassword').value
      const confirmation = event.currentTarget.elements.namedItem('confirmPassword')
      if (password !== confirmation.value) {
        confirmation.setCustomValidity('Passwords do not match.')
        confirmation.reportValidity()
        return
      }
      confirmation.setCustomValidity('')
      const email = location.state?.email || getDemoOtpChallenge()?.email || ''
      saveDemoPassword(email, password)
      clearDemoOtp()
      setNotice('Your password has been updated in this demo.')
      setStep(1)
      return
    }
    if (page === 'forgot' || page === 'signup' || isRegister) {
      const formData = new FormData(event.currentTarget)
      const email = String(formData.get('email') || '')
      const registration = isRegister ? Object.fromEntries(formData) : undefined
      createDemoOtp({ email, purpose: page })
      navigate('/verify-otp', { state: { purpose: page, email, registration } })
      return
    }
    if (isOtp) {
      const code = Array.from(event.currentTarget.querySelectorAll('.otp-inputs input')).map((input) => input.value).join('')
      const challenge = getDemoOtpChallenge()
      if (!challenge || !location.state?.purpose) {
        setNotice('Start this flow from registration or forgot password. Demo OTP: 123456.')
        return
      }
      if (!verifyDemoOtp(code)) {
        setNotice('The code is incorrect. For this demo, use 123456.')
        return
      }
      if (location.state.purpose === 'forgot') {
        clearDemoOtp()
        navigate('/reset-password', { state: { email: challenge.email } })
        return
      }
      if (location.state.purpose === 'pharmacy-register') {
        addRegistrationRequest(location.state.registration ?? {})
        clearDemoOtp()
        setNotice('Your pharmacy registration has been submitted for review.')
        setStep(1)
        return
      }
      createDemoSession({ role: 'customer', email: challenge.email, name: 'Jamie Rivera' })
      clearDemoOtp()
      setNotice('Your email is verified. Welcome to PharmCare.')
      setStep(1)
      return
    }
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') || '')
    const role = page === 'admin-login' ? 'admin' : page === 'pharmacy-login' ? 'pharmacy' : 'customer'
    const name = role === 'admin' ? 'Sam Bennett' : role === 'pharmacy' ? 'Greenleaf Pharmacy' : 'Jamie Rivera'
    createDemoSession({ role, email, name })
    setNotice('Demo sign-in complete. Welcome to PharmCare.')
    setStep(1)
  }

  if (isSplash || isWelcome) {
    return (
      <main className="welcome-screen">
        <div className="welcome-photo" />
        <div className="welcome-brand"><span className="brand-symbol"><Pill size={19} /></span><strong>pharm<span>care</span></strong></div>
        <div className="welcome-content">
          <span className="welcome-kicker"><HeartPulse size={15} /> LOCAL CARE, MADE EASIER</span>
          <h1>{isSplash ? <>Better access.<br /><em>Healthier days.</em></> : <>Your health journey,<br /><em>all in one place.</em></>}</h1>
          <p>Find trusted neighborhood pharmacies, check medicine availability, and compare prices with confidence.</p>
          <div className="welcome-actions"><Link className="button primary large" to={isSplash ? '/welcome' : '/signup'}>{isSplash ? 'Explore PharmCare' : 'Get started'} <ArrowRight size={17} /></Link><Link className="text-link" to="/login">I already have an account <ArrowRight size={15} /></Link></div>
          <div className="welcome-trust"><ShieldCheck size={16} /> Verified local pharmacies <span /> Private by design</div>
        </div>
        <div className="welcome-index">01 <span /> 03</div>
      </main>
    )
  }

  return (
    <main className={isPharmacyAuth ? 'auth-screen pharmacy-auth-screen' : 'auth-screen'}>
      <section className="auth-brand-panel">
        <Link className="brand-lockup light" to="/"><span className="brand-symbol"><Pill size={19} /></span><span>pharm<span>care</span><small>CARE, CLOSER</small></span></Link>
        <div className="auth-panel-copy"><span className="welcome-kicker"><ShieldCheck size={15} /> TRUSTED CARE, NEARBY</span><h2>Better access to the care around you.</h2><p>Thoughtful tools for finding medicine and getting to know your local pharmacy.</p></div>
        <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=85" alt="Healthcare professionals in a bright clinic" />
        <div className="auth-panel-caption">Closer to the care you need <span>PHARMCARE / 2026</span></div>
      </section>
      <section className="auth-form-panel">
        {isPharmacyAuth ? (
          <header className="pharmacy-auth-header">
            <Link className="brand-lockup" to="/">
              <span className="brand-symbol"><Pill size={19} /></span>
              <span>pharm<span>care</span><small>CARE, CLOSER</small></span>
            </Link>
            <Link to="/" className="pharmacy-back-link">
              <ArrowLeft size={14} /> Back to PharmCare Search
            </Link>
          </header>
        ) : (
          <Link to="/" className="back-home">
            <ArrowLeft size={15} /> Back to PharmCare
          </Link>
        )}
        <div className="auth-form-wrap">
          <div className="auth-step">
            {isPharmacyAuth ? 'PHARMACY PARTNER PORTAL' : isRegister ? 'PHARMACY PARTNER' : page === 'admin-login' ? 'ADMINISTRATION' : 'YOUR ACCOUNT'}
          </div>

          <h1>
            {step ? 'You’re all set' : isPharmacyAuth ? 'Manage Your Pharmacy' : auth.title}
          </h1>

          <p className="auth-subtitle">
            {notice || (isOtp
              ? `Enter the 6-digit code for ${location.state?.email || 'your account'}. Demo OTP: 123456.`
              : isPharmacyAuth
                ? 'Access your pharmacy dashboard, manage your listings and connect with customers.'
                : auth.text)}
          </p>

          {isPharmacyAuth && (
            <div className="pharmacy-auth-tabs">
              <Link to="/pharmacy/login" className={page === 'pharmacy-login' ? 'active' : ''}>Login</Link>
              <Link to="/pharmacy/register" className={page === 'pharmacy-register' ? 'active' : ''}>Sign Up</Link>
            </div>
          )}
          {step ? <div className="auth-success"><span><Check size={20} /></span><strong>{page === 'reset' ? 'Password updated' : isOtp && location.state?.purpose === 'pharmacy-register' ? 'Application submitted' : isOtp ? 'Email verified' : 'You’re signed in'}</strong><Link to={page === 'reset' ? '/login' : page === 'admin-login' ? '/admin/dashboard' : page === 'pharmacy-login' ? '/pharmacy/dashboard' : isOtp && location.state?.purpose === 'pharmacy-register' ? '/pharmacy/login' : '/'} className="button primary">{page === 'reset' ? 'Return to sign in' : isOtp && location.state?.purpose === 'pharmacy-register' ? 'Go to pharmacy sign in' : 'Continue to your dashboard'} <ArrowRight size={16} /></Link></div> : (
            <form className="auth-form" onSubmit={submit}>
              {isRegister && <label>Pharmacy name<input name="name" required placeholder="e.g. Greenleaf Pharmacy" /></label>}
              {isRegister && <label>Owner full name<input name="owner" required placeholder="Name of pharmacy owner" /></label>}
              {isRegister && <label>License number<input name="license" required placeholder="Enter your pharmacy license" /></label>}
              {isRegister && <label>Business address<input name="address" required placeholder="Street address, city" /></label>}
              {isRegister && <label>Contact phone<input name="phone" required type="tel" placeholder="(555) 000-0000" /></label>}
              {page === 'signup' && <label>Full name<input required autoComplete="name" placeholder="Your name" /></label>}
              {page === 'signup' && <label>Phone number<input required type="tel" placeholder="(555) 000-0000" /></label>}
              {page === 'reset' ? null : isOtp ? <div className="otp-inputs" aria-label="Six digit verification code">{Array.from({ length: 6 }, (_, index) => <input key={index} required aria-label={`Digit ${index + 1}`} inputMode="numeric" maxLength={1} pattern="[0-9]" onChange={(event) => { if (event.target.value) event.target.nextElementSibling?.focus() }} />)}</div> : <label>Email address<input name="email" required type="email" autoComplete="email" placeholder={isRegister ? 'owner@yourpharmacy.com' : 'you@example.com'} /></label>}
              {!['forgot', 'signup', 'otp', 'pharmacy-register'].includes(page) && <label>{page === 'reset' ? 'New password' : 'Password'}<input name={page === 'reset' ? 'newPassword' : 'password'} required type="password" autoComplete={page === 'admin-login' || page === 'pharmacy-login' ? 'current-password' : 'new-password'} placeholder={page === 'reset' ? 'Create a new password' : 'Enter your password'} minLength="6" /></label>}
              {page === 'reset' && <label>Confirm new password<input name="confirmPassword" required type="password" autoComplete="new-password" placeholder="Enter your new password again" minLength="6" onChange={(event) => event.target.setCustomValidity('')} /></label>}
              {page === 'signup' && <label className="checkbox-row"><input required type="checkbox" /> I agree to the <a href="#terms">Terms of Service</a> and Privacy Policy.</label>}
              {page === 'login' && <div className="form-aux"><label className="checkbox-row"><input type="checkbox" /> Remember me</label><Link to="/forgot-password">Forgot password?</Link></div>}
              <button type="submit" className="button primary auth-submit">{auth.submit}<ArrowRight size={16} /></button>
              {isOtp && <button type="button" className="button quiet auth-submit" onClick={() => { const challenge = getDemoOtpChallenge(); if (challenge) createDemoOtp({ email: challenge.email, purpose: challenge.purpose }); setNotice('A demo verification code has been renewed: 123456.') }}>Resend code</button>}
            </form>
          )}
          <div className="auth-divider"><span />OR<span /></div>
          {isPharmacyAuth && !step && (
            <button
              type="button"
              className="pharmacy-google-button"
              onClick={() => setNotice('Google sign-in is not connected yet. Please use your email and password.')}
            >
              <strong>G</strong>
              Continue with Google
            </button>
          )}
          {!isPharmacyAuth && (
            <>
              <div className="auth-switch">{page === 'login' || page === 'pharmacy-login' || page === 'admin-login' ? <>New to PharmCare? <Link to={page === 'pharmacy-login' ? '/pharmacy/register' : '/signup'}>Create an account</Link></> : <>Already have an account? <Link to={page === 'pharmacy-register' ? '/pharmacy/login' : '/login'}>Sign in</Link></>}</div>
              {!isRegister && page !== 'admin-login' && <div className="auth-portals"><span>Looking for a different space?</span><Link to="/pharmacy/login">Pharmacy portal</Link><Link to="/admin/login">Admin sign in</Link></div>}
            </>
          )}
        </div>
        <footer className="auth-footer">© 2026 PharmCare <span>Privacy</span><span>Help center</span></footer>
      </section>
    </main>
  )
}