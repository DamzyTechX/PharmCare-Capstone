import { ArrowUpRight, Check, Clock3, Eye, Heart, ShoppingCart, ShieldCheck, X } from 'lucide-react'
import { formatNaira } from '../utils/formatCurrency.js'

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

export function MedicineTile({ medicine, to, onClick, favourite = false, onFavourite, onQuickView, onAddToCart }) {
  const content = (
    <>
      <div className={`medicine-art ${medicine.color}`}><ProductImage medicine={medicine} /><i /></div>
      <div className="medicine-info">
        <div className="medicine-brand">{medicine.brand} · {medicine.strength}</div>
        <strong>{medicine.name}</strong>
        <span>{medicine.form} <b>·</b> {medicine.packSize || medicine.category}</span>
        <div className="medicine-card-meta"><span className={`availability-status ${medicine.availability === 'Low stock' ? 'low' : ''}`}>{medicine.availability || 'In stock'}</span><span>{medicine.pharmacyName || 'Local pharmacy'}</span></div>
        <div className="medicine-bottom"><div className="medicine-price"><small>{medicine.samplePrice ? 'Sample price' : 'Price'}</small><b>{formatNaira(medicine.price)}</b></div><span>View details <ArrowUpRight size={14} /></span></div>
      </div>
    </>
  )
  const main = to
    ? <a href={to} className="medicine-tile-main" onClick={(event) => { event.preventDefault(); onClick?.() }}>{content}</a>
    : <button className="medicine-tile-main" type="button" onClick={onClick}>{content}</button>
  return (
    <article className="medicine-tile">
      {main}
      {onFavourite && <button type="button" className={`medicine-favourite ${favourite ? 'active' : ''}`} aria-label={favourite ? `Remove ${medicine.name} from favourites` : `Add ${medicine.name} to favourites`} aria-pressed={favourite} onClick={onFavourite}><Heart size={15} fill={favourite ? 'currentColor' : 'none'} /></button>}
      {(onQuickView || onAddToCart) && <div className="medicine-card-actions">{onQuickView && <button type="button" className="button secondary small-button" onClick={onQuickView}><Eye size={15} /> Quick View</button>}{onAddToCart && <button type="button" className="button primary small-button" onClick={onAddToCart}><ShoppingCart size={15} /> Add to Cart</button>}</div>}
    </article>
  )
}

export function QuickViewModal({ medicine, favourite, onFavourite, onAddToCart, onClose }) {
  if (!medicine) return null
  return (
    <div className="quick-view-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="quick-view-modal" role="dialog" aria-modal="true" aria-labelledby="quick-view-title">
        <button type="button" className="quick-view-close" aria-label="Close quick view" onClick={onClose}><X size={18} /></button>
        <div className={`quick-view-image medicine-art ${medicine.color}`}><ProductImage medicine={medicine} /></div>
        <div className="quick-view-copy">
          <span className="eyebrow">{medicine.category.toUpperCase()}</span>
          <h2 id="quick-view-title">{medicine.name}</h2>
          <p>{medicine.brand} · {medicine.strength} · {medicine.packSize}</p>
          <strong>{formatNaira(medicine.price)}</strong>
          <small>{medicine.samplePrice ? 'Sample demonstration price' : 'Current price'}</small>
          <div className="quick-view-meta"><span>{medicine.availability}</span><span>{medicine.pharmacyName}</span></div>
          <div className="quick-view-actions"><button type="button" className="button primary" onClick={onAddToCart}><ShoppingCart size={16} /> Add to Cart</button><button type="button" className="button secondary" aria-pressed={favourite} onClick={onFavourite}><Heart size={16} fill={favourite ? 'currentColor' : 'none'} /> {favourite ? 'Saved' : 'Favourite'}</button></div>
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