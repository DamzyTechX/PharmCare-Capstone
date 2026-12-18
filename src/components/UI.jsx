import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Clock3, Eye, Heart, MapPin, ShoppingCart, ShieldCheck, X } from 'lucide-react'
import { pharmacies, priceOffers } from '../data/mockData.js'
import { formatNaira } from '../utils/formatCurrency.js'
import { getListingStatus } from '../services/mockApi.js'

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="heading-action">{action}</div>}
    </div>
  )
}

export function SectionHeading({ title, action }) {
  return <div className="section-heading"><h2>{title}</h2>{action}</div>
}

export function MetricCard({ label, value, note, icon: Icon, tone = 'green' }) {
  return (
    <article className={`metric-card ${tone}`}>
      <div className={`metric-icon ${tone}`}>{Icon && <Icon size={18} strokeWidth={1.8} />}</div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      {note && <div className="metric-note">{note}</div>}
    </article>
  )
}

export function StatusPill({ children }) {
  const value = String(children ?? '')
  const tone = /\b(verified|active|approved|completed|resolved)\b|\bin stock\b/i.test(value)
    ? 'success'
    : /\b(review|pending|open|low|information)\b/i.test(value)
      ? 'warning'
      : /\b(reject|rejected|paused|expired|closed)\b/i.test(value)
        ? 'danger'
        : 'neutral'
  return <span className={`status-pill ${tone}`}><span />{value}</span>
}

export function ProductImage({ medicine }) {
  return (
    <>
      {medicine.imageUrl && <img className="product-image" src={medicine.imageUrl} alt={medicine.imageAlt || medicine.name} loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none'; event.currentTarget.nextElementSibling.style.display = 'grid' }} />}
      <span className="product-image-fallback" aria-hidden="true">{medicine.image}</span>
    </>
  )
}

export function MedicineTile({ medicine, to, onClick, onQuickView, onAddToCart, onOrderNow }) {
  const offers = priceOffers
    .filter((offer) => offer.medicineId === medicine.id && getListingStatus(offer.pharmacyId) === 'Visible')
    .map((offer) => ({ ...offer, pharmacy: pharmacies.find((pharmacy) => pharmacy.id === offer.pharmacyId) }))
    .filter((offer) => offer.pharmacy && Number.isFinite(Number(offer.price)) && Number(offer.price) > 0 && !/out of stock|unavailable/i.test(offer.stock ?? ''))
    .sort((first, second) => Number(first.price) - Number(second.price))
  const lowestOffer = offers[0]
  const listedPrice = Number(lowestOffer?.price)
  const hasPrice = Number.isFinite(listedPrice) && listedPrice > 0
  const content = (
    <>
      <div className={`medicine-art ${medicine.color}`}><ProductImage medicine={medicine} /><i /></div>
      <div className="medicine-info">
        <strong>{medicine.name}</strong>
        {medicine.description && <p className="medicine-tile-description">{medicine.description}</p>}
        <div className="medicine-bottom">
          <div className="medicine-price">
            <small>{hasPrice ? (lowestOffer.pharmacy.source === 'demo' ? 'Lowest demo-listed price' : 'Lowest available offer') : 'Price unavailable'}</small>
            <b>{hasPrice ? formatNaira(listedPrice) : 'Price unavailable'}</b>
            {lowestOffer && <span className="medicine-selected-pharmacy"><MapPin size={11} /> {lowestOffer.pharmacy.name}{lowestOffer.pharmacy.source === 'demo' ? ' · Demo offer' : ''}</span>}
          </div>
        </div>
      </div>
    </>
  )
  const main = to
    ? <Link to={to} className="medicine-tile-main">{content}</Link>
    : <button className="medicine-tile-main" type="button" onClick={onClick} aria-label={`View details for ${medicine.name}`}>{content}</button>
  return (
    <article className="medicine-tile">
      {main}
      <div className="medicine-card-actions">
        {onQuickView && <button type="button" className="button secondary small-button" onClick={onQuickView}><Eye size={15} /> Quick View</button>}
        <Link className="button secondary small-button" to={to || `/medicines/${medicine.id}`}>View Details</Link>
        <Link className="button secondary small-button" to={`/price-comparison?medicine=${encodeURIComponent(medicine.id)}`}>Compare Prices</Link>
        {onAddToCart && <button type="button" className="button primary small-button" onClick={onAddToCart} disabled={!hasPrice || !offers.length}><ShoppingCart size={15} /> Add to Cart</button>}
        {onOrderNow && <button type="button" className="button primary small-button medicine-card-order-button" onClick={() => lowestOffer && onOrderNow(lowestOffer)} disabled={!lowestOffer} title={lowestOffer ? `Checkout with ${lowestOffer.pharmacy.name} at ${formatNaira(lowestOffer.price)}` : 'No pharmacy offer is currently available'}><ShoppingCart size={15} /> Order Now</button>}
        {onOrderNow && !lowestOffer && <span className="medicine-card-no-offer" role="status">No pharmacy offer is currently available.</span>}
      </div>
    </article>
  )
}

export function QuickOrderConfirmationModal({ selection, delivery, onCancel, onEditAddress, onConfirm }) {
  const dialogRef = useRef(null)
  useEffect(() => {
    if (!selection) return undefined
    const previousFocus = document.activeElement
    dialogRef.current?.querySelector('.quick-order-cancel')?.focus()
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus?.()
    }
  }, [selection, onCancel])

  if (!selection) return null
  const { medicine, offer } = selection
  return <div className="quick-order-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}>
    <section ref={dialogRef} className="quick-order-modal" role="dialog" aria-modal="true" aria-labelledby="quick-order-title">
      <div className={`quick-order-image medicine-art ${medicine.color}`}><ProductImage medicine={medicine} /></div>
      <div className="quick-order-copy"><span className="eyebrow">ORDER REVIEW</span><h2 id="quick-order-title">{medicine.name}</h2><p className="quick-order-pharmacy">{offer.pharmacy?.name || 'Selected pharmacy'}{offer.pharmacy?.source === 'demo' ? ' · Sample offer' : ''}</p><strong className="quick-order-price">{formatNaira(offer.price)}</strong><span className="quick-order-quantity">Quantity: 1</span><p className="quick-order-message">Would you like to continue to payment?</p><p className="quick-order-delivery"><strong>Deliver to:</strong> {[delivery?.address, delivery?.area, delivery?.city, delivery?.state, delivery?.country].filter(Boolean).join(', ') || 'No saved delivery address'}</p><button type="button" className="quick-order-edit-address" onClick={onEditAddress}>Edit delivery address in profile</button></div>
      <footer><button type="button" className="button secondary quick-order-cancel" onClick={onCancel}>Cancel</button><button type="button" className="button primary quick-order-confirm" onClick={onConfirm}>Confirm</button></footer>
    </section>
  </div>
}

export function QuickViewModal({ medicine, favourite, onFavourite, onAddToCart, onClose }) {
  const dialogRef = useRef(null)
  useEffect(() => {
    if (!medicine) return undefined
    const previousFocus = document.activeElement
    const dialog = dialogRef.current
    dialog?.querySelector('.quick-view-close')?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab' || !dialog) return
      const focusable = [...dialog.querySelectorAll('a[href], button:not([disabled])')]
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus?.()
    }
  }, [medicine, onClose])

  if (!medicine) return null
  const offers = priceOffers
    .filter((offer) => offer.medicineId === medicine.id)
    .map((offer) => ({ ...offer, pharmacy: pharmacies.find((pharmacy) => pharmacy.id === offer.pharmacyId) }))
    .filter((offer) => offer.pharmacy && getListingStatus(offer.pharmacyId) === 'Visible')
    .sort((first, second) => first.price - second.price)
  const strengths = medicine.availableStrengths ?? medicine.strengths ?? [medicine.strength].filter(Boolean)
  const quantities = medicine.availableQuantities ?? medicine.quantities ?? [medicine.packSize].filter(Boolean)
  const requiresPrescription = Boolean(medicine.requiresPrescription)
    || /prescription|healthcare professional/i.test(medicine.description ?? '')

  return (
    <div className="quick-view-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section ref={dialogRef} className="quick-view-modal" role="dialog" aria-modal="true" aria-labelledby="quick-view-title" aria-describedby="quick-view-description">
        <button type="button" className="quick-view-close" aria-label="Close quick view" onClick={onClose}><X size={18} /></button>
        <div className={`quick-view-image medicine-art ${medicine.color}`}><ProductImage medicine={medicine} /></div>
        <div className="quick-view-copy">
          <span className="eyebrow">{medicine.category?.toUpperCase()}</span>
          <h2 id="quick-view-title">{medicine.name}</h2>
          <p id="quick-view-description">{medicine.description || 'No additional description is available for this listing.'}</p>
          {requiresPrescription && <p className="quick-view-safety" role="note"><ShieldCheck size={16} /> Prescription medicine. Use only as directed by a healthcare professional.</p>}
          <dl className="quick-view-details">
            {medicine.brand && <div><dt>Brand</dt><dd>{medicine.brand}</dd></div>}
            {medicine.form && <div><dt>Form</dt><dd>{medicine.form}</dd></div>}
            {strengths.length > 0 && <div><dt>Listed strength</dt><dd>{strengths.join(', ')}</dd></div>}
            {quantities.length > 0 && <div><dt>Pack quantity</dt><dd>{quantities.join(', ')}</dd></div>}
            {medicine.availability && <div><dt>Availability</dt><dd>{medicine.availability}</dd></div>}
          </dl>
          {offers.length > 0 && <section className="quick-view-offers" aria-labelledby="quick-view-offers-title">
            <h3 id="quick-view-offers-title">Pharmacy price comparison</h3>
            <ul>{offers.map((offer) => <li key={offer.pharmacyId}>
              <span><Link to={`/pharmacies/${offer.pharmacy.id}`}>{offer.pharmacy.name}</Link><small>{offer.pharmacy.source === 'demo' ? 'Demo location not verified · sample availability' : `${offer.pharmacy.address} · ${offer.stock}`}</small></span>
              <strong>{formatNaira(offer.price)}</strong>
            </li>)}</ul>
            {medicine.samplePrice && <small className="quick-view-demo-note">Illustrative sample prices; confirm current price and availability with the pharmacy.</small>}
          </section>}
          <div className="quick-view-actions">
            <button type="button" className="button primary" onClick={onAddToCart} disabled={!offers.length}><ShoppingCart size={16} /> Add to Cart</button>
            <button type="button" className="button secondary" aria-pressed={favourite} onClick={onFavourite}><Heart size={16} fill={favourite ? 'currentColor' : 'none'} /> {favourite ? 'Saved' : 'Favourite'}</button>
            <Link className="button secondary" to={`/medicines/${medicine.id}`} onClick={onClose}>View Details <ArrowRight size={16} /></Link>
            <Link className="quick-view-compare-link" to={`/compare-prices?medicine=${encodeURIComponent(medicine.name)}`} onClick={onClose}>Open full price comparison</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
export function PharmacyMark({ pharmacy, size = 'normal' }) {
  return <span className={`pharmacy-mark ${pharmacy.color} ${size}`}>{pharmacy.initials}</span>
}

export function CheckItem({ children, done = true }) {
  return <div className={`check-item ${done ? 'done' : ''}`}><span>{done ? <Check size={13} /> : <Clock3 size={13} />}</span>{children}</div>
}

export function VerifiedMark() {
  return <span className="verified-mark"><ShieldCheck size={14} /> Verified</span>
}

export function SearchBox({ value, onChange, onSubmit, placeholder = 'Search medicines by name or brand' }) {
  return (
    <form className="search-box" onSubmit={onSubmit} role="search">
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label="Search medicines" />
      <button className="button primary" type="submit">Search</button>
    </form>
  )
}

export function EmptyState({ title, children }) {
  return <div className="empty-state"><div className="empty-dot" /><strong>{title}</strong><p>{children}</p></div>
}
