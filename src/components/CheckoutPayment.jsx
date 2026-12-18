import { useEffect, useState } from 'react'
import { Check, Copy, CreditCard, Landmark, Smartphone, Wallet } from 'lucide-react'
import { paymentService, getPaymentStatus } from '../services/paymentService.js'
import { formatNaira } from '../utils/formatCurrency.js'

const paymentOptions = [
  { id: 'card', label: 'Select Card', description: 'Pay through a secure hosted payment page.', Icon: CreditCard },
  { id: 'bank_transfer', label: 'Select Bank Transfer', description: 'Use a unique account and reference for this order.', Icon: Landmark },
  { id: 'ussd', label: 'Select USSD', description: 'Pay from a supported bank using USSD instructions.', Icon: Smartphone },
  { id: 'pay_on_delivery', label: 'Select Pay on Delivery', description: 'Pay the pharmacy when your order is delivered.', Icon: Wallet },
]

function CopyValue({ label, value }) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  if (value === null || value === undefined || value === '') return null
  async function copy() {
    try {
      await navigator.clipboard.writeText(String(value))
      setCopied(true)
      setCopyError(false)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
      setCopyError(true)
    }
  }
  return <span className="payment-copy-control"><button type="button" className="payment-copy-button" onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? 'Copied' : `Copy ${label}`}</button>{copyError && <small role="alert">Clipboard unavailable. Select and copy the value.</small>}</span>
}

function CheckoutPayment({ paymentMethod, onPaymentMethodChange, supportsPayOnDelivery, total, paymentData = null, paymentStatus = 'Awaiting Payment', selectedProvider = '', onProviderChange, onHostedPaymentContinue, onVerifyPayment, onRetryPayment, onContinueToConfirmation, isContinuing = false }) {
  const [providers, setProviders] = useState([])
  const [providerError, setProviderError] = useState('')
  const [providerLoading, setProviderLoading] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [redirecting, setRedirecting] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    if (paymentMethod !== 'ussd') return undefined
    let active = true
    paymentService.getUssdProviders()
      .then((items) => { if (active) setProviders(items) })
      .catch(() => { if (active) setProviderError('Payment options could not be loaded. Please try another method.') })
      .finally(() => { if (active) setProviderLoading(false) })
    return () => { active = false }
  }, [paymentMethod])

  const options = paymentOptions.filter((option) => option.id !== 'pay_on_delivery' || supportsPayOnDelivery)
  const status = getPaymentStatus(paymentStatus)
  const bank = paymentData?.bankTransfer || null
  const ussd = paymentData?.ussd || null
  const hosted = paymentData?.hostedAuthorization || null
  const hostedUrl = hosted?.redirectUrl || hosted?.authorizationUrl || paymentData?.redirectUrl
  const bankReady = Boolean(
    bank?.bankName
    && bank?.accountName
    && bank?.accountNumber
    && paymentData?.reference
    && Number.isFinite(Number(paymentData?.amount))
    && paymentData?.instructions
  )
  const ussdChoices = paymentData?.ussdProviders?.length ? paymentData.ussdProviders : providers

  function selectPaymentMethod(id) {
    setProviderError('')
    setPaymentError('')
    setProviderLoading(id === 'ussd')
    onPaymentMethodChange(id)
  }
  async function continueToHostedPayment() {
    setRedirecting(true)
    setPaymentError('')
    try {
      if (onHostedPaymentContinue) {
        await onHostedPaymentContinue()
        return
      }
      const redirect = new URL(hostedUrl)
      if (redirect.protocol !== 'https:') throw new Error('Secure redirect URL required')
      window.location.assign(redirect.toString())
    } catch {
      setPaymentError('Secure payment could not be opened. Please try again or choose another method.')
      setRedirecting(false)
    }
  }
  async function verifyPayment() {
    setActionLoading(true)
    setPaymentError('')
    try {
      await onVerifyPayment?.()
    } catch {
      setPaymentError('We could not check the payment yet. Please try again later.')
    } finally {
      setActionLoading(false)
    }
  }
  async function retryPayment() {
    setActionLoading(true)
    setPaymentError('')
    try {
      await onRetryPayment?.()
    } catch {
      setPaymentError('Payment could not be restarted. Please try again later.')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <section className="checkout-payment-panel" id="payment-methods">
      <div className="checkout-payment-heading"><div><span className="eyebrow">PAYMENT</span><h2>Choose how to pay</h2></div><span className={`payment-status-badge payment-status-${status.toLowerCase().replaceAll(' ', '-')}`}>{status}</span></div>
      <div className="checkout-payment-options" role="radiogroup" aria-label="Payment method">
        {options.map(({ id, label, description, Icon }) => <button type="button" role="radio" aria-checked={paymentMethod === id} key={id} className={`checkout-payment-card ${paymentMethod === id ? 'selected' : ''}`} onClick={() => selectPaymentMethod(id)}><span className="checkout-payment-icon"><Icon size={19} /></span><span className="checkout-payment-copy"><strong>{label}</strong><small>{description}</small></span><span className="checkout-payment-radio" aria-hidden="true" /></button>)}
      </div>

      {paymentMethod === 'card' && <div className="payment-method-details">
        <h3>Secure card payment</h3>
        {hostedUrl ? <><p className="payment-integration-note">Card details are collected only by the secure payment provider. PharmCare does not receive or store card credentials.</p><button type="button" className="button primary" onClick={continueToHostedPayment} disabled={redirecting}>{redirecting ? 'Opening secure payment…' : 'Continue to secure payment'}</button></> : <div className="payment-waiting-state" role="status"><CreditCard size={20} /><span><strong>Secure card checkout is being connected</strong><small>Card entry will open in the payment provider’s hosted checkout when payment initialization is available. Card details are not collected on this page.</small></span></div>}
      </div>}

      {paymentMethod === 'bank_transfer' && <div className="payment-method-details">
        <h3>Bank transfer</h3>
        {bankReady ? <><p className="payment-transfer-instruction">Transfer the exact amount to the account details provided. Your payment will be confirmed after transaction verification.</p><dl className="payment-transfer-details"><div><dt>Bank name</dt><dd><span>{bank.bankName}</span><CopyValue label="bank name" value={bank.bankName} /></dd></div><div><dt>Account name</dt><dd><span>{bank.accountName}</span><CopyValue label="account name" value={bank.accountName} /></dd></div><div><dt>Account number</dt><dd><span>{bank.accountNumber}</span><CopyValue label="account number" value={bank.accountNumber} /></dd></div><div><dt>Amount payable</dt><dd><span>{formatNaira(paymentData.amount)}</span><CopyValue label="amount" value={formatNaira(paymentData.amount)} /></dd></div><div><dt>Payment reference</dt><dd><span>{paymentData.reference}</span><CopyValue label="payment reference" value={paymentData.reference} /></dd></div>{paymentData?.expiresAt && <div><dt>Payment expires</dt><dd>{new Date(paymentData.expiresAt).toLocaleString()}</dd></div>}</dl><p className="payment-backend-instructions">{paymentData.instructions}</p>{onVerifyPayment && <button type="button" className="button primary payment-action-button" onClick={verifyPayment} disabled={actionLoading}>{actionLoading ? 'Checking payment…' : 'I Have Made Payment'}</button>}</> : <p className="payment-waiting-state" role="status"><Landmark size={20} /><span><strong>Bank transfer details are not available yet.</strong><small>Bank name, account name, account number, amount, reference and transfer instructions will appear when provided by the payment service.</small></span></p>}
      </div>}

      {paymentMethod === 'ussd' && <div className="payment-method-details">
        <h3>USSD payment</h3>
        {providerLoading ? <p role="status">Loading available providers…</p> : providerError ? <p className="form-error" role="alert">{providerError}</p> : ussdChoices.length ? <label className="ussd-provider-select">Bank or payment provider<select value={selectedProvider} onChange={(event) => onProviderChange?.(event.target.value)}><option value="" disabled>Select a provider</option>{ussdChoices.map((provider) => <option key={provider.id || provider.code} value={provider.id || provider.code}>{provider.name || provider.label}</option>)}</select></label> : <p className="payment-waiting-state" role="status"><Smartphone size={20} /><span><strong>USSD options will appear when payment initialization is connected.</strong><small>Provider selection, code generation and transaction verification depend on the payment service.</small></span></p>}
        {ussd && <div className="payment-ussd-instructions"><strong>{ussd.title || 'Complete payment with USSD'}</strong><p>Amount: {formatNaira(paymentData?.amount ?? total)}</p>{ussd.instructions && <p>{ussd.instructions}</p>}{ussd.code && <><code>{ussd.code}</code><CopyValue label="USSD code" value={ussd.code} /></>}{ussd.expiresAt && <small>Expires {new Date(ussd.expiresAt).toLocaleString()}</small>}{ussd.code && paymentData?.reference && onVerifyPayment && <button type="button" className="button primary payment-action-button" onClick={verifyPayment} disabled={actionLoading}>{actionLoading ? 'Checking payment…' : 'I Have Completed Payment'}</button>}</div>}
      </div>}

      {paymentMethod === 'pay_on_delivery' && <div className="payment-method-details"><h3>Pay on Delivery</h3><p>This method is supported by every pharmacy in the order. Amount payable on delivery: <strong>{formatNaira(total)}</strong>. Payment remains outstanding until collected by the pharmacy.</p></div>}
      {status === 'Paid' && onContinueToConfirmation && <button type="button" className="button primary payment-action-button" onClick={onContinueToConfirmation} disabled={isContinuing}>{isContinuing ? 'Preparing order…' : 'Continue to Order Confirmation'}</button>}
      {paymentMethod === 'pay_on_delivery' && supportsPayOnDelivery && onContinueToConfirmation && <button type="button" className="button primary payment-action-button" onClick={onContinueToConfirmation} disabled={isContinuing}>{isContinuing ? 'Preparing order…' : 'Continue to Order Confirmation'}</button>}
      {(status === 'Failed' || status === 'Expired') && onRetryPayment && <button type="button" className="button secondary payment-action-button" onClick={retryPayment} disabled={actionLoading}>{actionLoading ? 'Retrying…' : 'Retry Payment'}</button>}
      {paymentError && <p className="form-error" role="alert">{paymentError}</p>}
      <p className="checkout-payment-footnote">Payment status changes only after verification from the payment service. <button type="button" className="payment-review-link" onClick={() => document.getElementById('checkout-order-summary')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>Review order summary</button></p>
    </section>
  )
}

export default CheckoutPayment
