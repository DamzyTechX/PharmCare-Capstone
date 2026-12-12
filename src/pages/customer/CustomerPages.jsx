import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BadgeCheck, Clock3, Heart, MapPin, Navigation, PackageCheck, Search, ShieldCheck, SlidersHorizontal, Star, TrendingDown } from 'lucide-react'
import { medicines, pharmacies as demoPharmacies, priceOffers } from '../../data/mockData.js'
import { getCustomerProfile, getListingStatus, getPublicPharmacyOverrides, saveCustomerProfile } from '../../services/mockApi.js'

const publicPharmacyOverrides = getPublicPharmacyOverrides()
const pharmacies = demoPharmacies.map((pharmacy) => pharmacy.id === 'p1' ? { ...pharmacy, ...publicPharmacyOverrides } : pharmacy)
import { CheckItem, EmptyState, MedicineTile, PageHeading, PharmacyMark, SectionHeading, StatusPill, VerifiedMark } from '../../components/UI.jsx'

const money = (value) => `$${Number(value).toFixed(2)}`

function PharmacyCard({ pharmacy }) {
  return (
    <article className="pharmacy-card">
      <PharmacyMark pharmacy={pharmacy} />
      <div className="pharmacy-card-main">
        <div className="pharmacy-name-row"><Link to={`/pharmacies/${pharmacy.id}`}><strong>{pharmacy.name}</strong></Link><VerifiedMark /></div>
        <span><MapPin size={14} />{pharmacy.address}</span>
        <div className="pharmacy-card-meta"><span><Star size={13} fill="currentColor" /> {pharmacy.rating} <small>({pharmacy.reviews})</small></span><i /><span>{pharmacy.distance}</span><i /><span className="open-now"><span />{pharmacy.hours}</span></div>
      </div>
      <Link to={`/pharmacies/${pharmacy.id}`} className="icon-button card-arrow" aria-label={`View ${pharmacy.name}`}><ArrowUpRight size={17} /></Link>
    </article>
  )
}

function HomePage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const visiblePharmacies = pharmacies.filter((pharmacy) => getListingStatus(pharmacy.id) === 'Visible')
  function search(event) {
    event.preventDefault()
    navigate(`/search-results?q=${encodeURIComponent(query)}`)
  }
  return (
    <>
      <section className="home-hero">
        <div className="hero-copy"><span className="eyebrow"><span className="eyebrow-dot" /> YOUR NEIGHBORHOOD, IN GOOD HEALTH</span><h1>Find your medicine.<br /><em>Feel more at ease.</em></h1><p>Search local availability, compare prices, and get to know the pharmacies near you.</p><form className="hero-search" onSubmit={search}><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Medicine name, brand, or strength" aria-label="Search medicines" /><button type="submit">Find medicine <ArrowRight size={15} /></button></form><div className="hero-reassurance"><ShieldCheck size={15} /><span>Information from verified local pharmacies</span><i /> Updated today</div></div>
        <div className="hero-image" role="img" aria-label="Pharmacist helping a customer"><div className="hero-photo-caption"><span><span className="live-dot" /> LOCAL PHARMACY</span><strong>Good care, right around the corner.</strong></div><div className="hero-image-note"><span className="hero-note-icon"><MapPin size={17} /></span><span><b>3 verified</b><small>pharmacies nearby</small></span><ArrowUpRight size={16} /></div></div>
        <div className="hero-index"><span>01</span> / 03</div>
      </section>
      <section className="dashboard-section">
        <SectionHeading title="Popular near you" action={<Link className="inline-link" to="/medicines">Browse all medicines <ArrowRight size={15} /></Link>} />
        <div className="medicine-grid compact">{medicines.slice(0, 4).map((medicine) => <MedicineTile key={medicine.id} medicine={medicine} onClick={() => navigate(`/medicines/${medicine.id}`)} />)}</div>
      </section>
      <section className="home-lower-grid">
        <div className="dashboard-section nearby-section"><SectionHeading title="Your nearby pharmacies" action={<Link className="inline-link" to="/pharmacies">View all <ArrowRight size={15} /></Link>} />{visiblePharmacies.slice(0, 2).map((pharmacy) => <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} />)}</div>
        <aside className="care-note"><span className="care-note-icon"><Heart size={18} /></span><span className="eyebrow">A LITTLE REMINDER</span><h3>Your health, at your pace.</h3><p>For advice about a medicine, a local pharmacist can help you make an informed choice.</p><Link to="/pharmacies">Meet your local pharmacists <ArrowRight size={14} /></Link><div className="care-note-art">Rx</div></aside>
      </section>
      <div className="disclaimer"><ShieldCheck size={15} /><span>PharmCare shares pharmacy-provided information and does not replace professional medical advice.</span><Link to="/pharmacies">Learn more</Link></div>
    </>
  )
}

function MedicineList({ page }) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [category, setCategory] = useState(searchParams.get('category') ?? 'All medicines')
  const categories = ['All medicines', 'Pain relief', 'Allergy', 'Vitamins', 'Digestive health']
  const filtered = medicines.filter((medicine) => `${medicine.name} ${medicine.brand} ${medicine.strength} ${medicine.category}`.toLowerCase().includes(query.toLowerCase()) && (category === 'All medicines' || medicine.category === category))
  function submit(event) {
    event.preventDefault()
    setSearchParams({ q: query, ...(category !== 'All medicines' ? { category } : {}) })
  }
  return (
    <>
      <PageHeading eyebrow="MEDICINE DIRECTORY" title={page === 'results' ? 'Search results' : 'Find a medicine'} description={page === 'results' && query ? `Showing local options for “${query}”.` : 'Explore common medicines and check local availability.'} />
      <form className="directory-search" onSubmit={submit}><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by medicine, brand, or strength" aria-label="Search medicines" /><button className="button primary">Search</button></form>
      <div className="directory-toolbar"><div className="filter-tabs" role="group" aria-label="Filter by category">{categories.map((item) => <button key={item} type="button" className={category === item ? 'selected' : ''} onClick={() => { setCategory(item); setSearchParams({ q: query, ...(item !== 'All medicines' ? { category: item } : {}) }) }}>{item}</button>)}</div><span className="results-count"><SlidersHorizontal size={15} /> {filtered.length} medicines</span></div>
      {filtered.length ? <div className="medicine-grid">{filtered.map((medicine) => <MedicineTile key={medicine.id} medicine={medicine} onClick={() => navigate(`/medicines/${medicine.id}`)} />)}</div> : <EmptyState title="No medicines found">Try a different name, brand, or category.</EmptyState>}
      <p className="data-footnote">Availability and pricing are sample information for demonstration.</p>
    </>
  )
}

function MedicineDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const medicine = medicines.find((item) => item.id === id)
  if (!medicine) return <><PageHeading eyebrow="MEDICINE DIRECTORY" title="Medicine not found" description="This medicine is not available in the demo catalog." /><EmptyState title="Unknown medicine">The medicine link may be outdated or incomplete. <Link to="/medicines">Browse the medicine directory</Link></EmptyState></>
  const offers = priceOffers.filter((offer) => offer.medicineId === medicine.id && getListingStatus(offer.pharmacyId) === 'Visible').sort((a, b) => a.price - b.price)
  return (
    <>
      <div className="back-row"><Link to="/medicines">← Back to medicines</Link><span>Medicine details</span></div>
      <section className="detail-top"><div className={`detail-art medicine-art ${medicine.color}`}><span>{medicine.image}</span><i /></div><div className="detail-copy"><div className="eyebrow">{medicine.category.toUpperCase()}</div><h1>{medicine.name}</h1><div className="detail-subtitle">{medicine.brand} <i /> {medicine.strength} <i /> {medicine.form}</div><p>{medicine.description}</p><div className="detail-meta"><span><PackageCheck size={16} /> {offers.length} local listings</span><span><ShieldCheck size={16} /> Pharmacy information</span></div><button className="button primary" onClick={() => navigate(`/price-comparison?medicine=${medicine.id}`)}>Compare local prices <ArrowRight size={16} /></button></div><aside className="safety-note"><ShieldCheck size={18} /><strong>Important</strong><p>Always follow the product label and advice from your healthcare professional.</p></aside></section>
      <section className="dashboard-section"><SectionHeading title="Available nearby" action={<Link to={`/price-comparison?medicine=${medicine.id}`} className="inline-link">Full price comparison <ArrowRight size={14} /></Link>} /><div className="offer-list">{offers.slice(0, 3).map((offer) => { const pharmacy = pharmacies.find((item) => item.id === offer.pharmacyId); return <div key={pharmacy.id} className="offer-row"><PharmacyMark pharmacy={pharmacy} size="small" /><div><Link to={`/pharmacies/${pharmacy.id}`}><strong>{pharmacy.name}</strong></Link><small>{pharmacy.distance} · {offer.stock}</small></div><strong>{money(offer.price)}</strong><Link to={`/pharmacies/${pharmacy.id}`} className="button secondary small-button">Pharmacy details</Link></div> })}</div></section>
    </>
  )
}

function PriceComparison() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedId = searchParams.get('medicine')
  const requestedMedicine = medicines.find((medicine) => medicine.id === requestedId)
  const [selectedId, setSelectedId] = useState(requestedMedicine?.id || (requestedId ? '' : 'm1'))
  const selected = medicines.find((medicine) => medicine.id === selectedId)
  const offers = selected ? priceOffers.filter((offer) => offer.medicineId === selectedId && getListingStatus(offer.pharmacyId) === 'Visible').sort((a, b) => a.price - b.price) : []
  function select(event) {
    setSelectedId(event.target.value)
    setSearchParams({ medicine: event.target.value })
  }
  const saving = offers.length > 1 ? offers.at(-1).price - offers[0].price : 0
  return (
    <>
      <PageHeading eyebrow="SMARTER LOCAL CHOICES" title="Compare prices" description="Compare pharmacy-listed prices for the same medicine nearby." />
      <div className="comparison-select"><label htmlFor="compare-medicine">MEDICINE</label><select id="compare-medicine" value={selectedId} onChange={select}>{medicines.map((medicine) => <option key={medicine.id} value={medicine.id}>{medicine.name} · {medicine.strength}</option>)}</select><span><Navigation size={15} /> Within 3 miles <span className="chevron">⌄</span></span></div>
      {!selected && <EmptyState title="Medicine not found">Choose a medicine from the list or <Link to="/medicines">browse the directory</Link>.</EmptyState>}
      {selected && <><div className="comparison-summary"><div className={`summary-medicine ${selected.color}`}><span>{selected.image}</span></div><div><span className="eyebrow">BEST LOCAL PRICE</span><h2>{selected.name} <small>{selected.strength}</small></h2><p>{offers.length} pharmacy listings near Brooklyn, NY</p></div><div className="summary-price"><span>FROM</span><strong>{offers[0] ? money(offers[0].price) : '—'}</strong></div><div className="savings"><TrendingDown size={16} /><span>Save up to<br /><b>{money(saving)}</b></span></div></div>
      <div className="dashboard-section comparison-results"><SectionHeading title="Local pharmacy prices" /><div className="comparison-table-wrap"><table className="data-table"><thead><tr><th>PHARMACY</th><th>AVAILABILITY</th><th>DISTANCE</th><th>PRICE</th><th /></tr></thead><tbody>{offers.map((offer, index) => { const pharmacy = pharmacies.find((item) => item.id === offer.pharmacyId); return <tr key={pharmacy.id}><td><div className="table-pharmacy"><PharmacyMark pharmacy={pharmacy} size="small" /><span><Link to={`/pharmacies/${pharmacy.id}`}>{pharmacy.name}</Link>{index === 0 && <small className="best-price"><TrendingDown size={12} /> Best price</small>}</span></div></td><td><StatusPill>{offer.stock}</StatusPill></td><td>{pharmacy.distance}</td><td className="price-cell">{money(offer.price)}</td><td><Link className="table-action" to={`/pharmacies/${pharmacy.id}`}>View <ArrowUpRight size={14} /></Link></td></tr> })}</tbody></table>{selected && offers.length === 0 && <EmptyState title="No demo listings available">No pharmacy in the demo directory currently lists this medicine.</EmptyState>}</div></div></>}
      <div className="disclaimer"><ShieldCheck size={15} /><span>Prices are provided by pharmacies and may change. Contact the pharmacy to confirm.</span></div>
    </>
  )
}

function PharmaciesPage() {
  const [query, setQuery] = useState('')
  const visible = pharmacies.filter((pharmacy) => getListingStatus(pharmacy.id) === 'Visible' && `${pharmacy.name} ${pharmacy.address}`.toLowerCase().includes(query.toLowerCase()))
  return <><PageHeading eyebrow="YOUR COMMUNITY, CONNECTED" title="Nearby pharmacies" description="Meet verified pharmacists and pharmacies in your neighborhood." /><form className="directory-search" onSubmit={(event) => event.preventDefault()}><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or neighborhood" aria-label="Search pharmacies" /><button className="button primary" type="submit">Find pharmacies</button></form><div className="pharmacy-list-heading"><strong>{visible.length} pharmacies nearby</strong><span><SlidersHorizontal size={15} /> Sorted by distance</span></div>{visible.length ? <div className="pharmacy-list">{visible.map((pharmacy) => <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} />)}</div> : <EmptyState title="No pharmacies found">Try another pharmacy name or neighborhood.</EmptyState>}<p className="data-footnote">Pharmacy details are sample information. Call to confirm current hours and medicine availability.</p></>
}

function PharmacyDetail({ verification = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const pharmacy = pharmacies.find((item) => item.id === id)
  if (!pharmacy) return <><PageHeading eyebrow="PHARMACY DIRECTORY" title="Pharmacy not found" description="This pharmacy is not available in the demo directory." /><EmptyState title="Unknown pharmacy">The pharmacy link may be outdated or incomplete. <Link to="/pharmacies">Browse nearby pharmacies</Link></EmptyState></>
  if (verification) return <><div className="back-row"><Link to={`/pharmacies/${pharmacy.id}`}>← Back to pharmacy</Link></div><PageHeading eyebrow="TRUST & TRANSPARENCY" title="Verification details" description="How PharmCare confirms pharmacy information." /><section className="verification-panel"><div className="verification-seal"><ShieldCheck size={27} /></div><div><StatusPill>Verified pharmacy</StatusPill><h2>{pharmacy.name}</h2><p>This pharmacy has completed PharmCare's sample verification review. Verification status is for demonstration only.</p></div></section><div className="verification-checks"><CheckItem>Business registration reviewed</CheckItem><CheckItem>Pharmacy license details reviewed</CheckItem><CheckItem>Address and contact information confirmed</CheckItem><CheckItem done={false}>Last reviewed: November 2026</CheckItem></div><div className="disclaimer"><ShieldCheck size={15} /><span>For the latest professional and licensing information, contact your local regulatory authority.</span></div></>
  return <><div className="back-row"><Link to="/pharmacies">← All pharmacies</Link></div><section className="pharmacy-profile-hero"><div className={`pharmacy-profile-mark ${pharmacy.color}`}>{pharmacy.initials}</div><div><div className="pharmacy-name-row"><h1>{pharmacy.name}</h1><VerifiedMark /></div><p><MapPin size={15} /> {pharmacy.address}</p><div className="pharmacy-card-meta"><span><Star size={13} fill="currentColor" /> {pharmacy.rating} <small>({pharmacy.reviews} reviews)</small></span><i /><span>{pharmacy.distance}</span><i /><span className="open-now"><span />{pharmacy.hours}</span></div></div><Link className="button secondary" to={`/pharmacies/${pharmacy.id}/verification`}><BadgeCheck size={16} /> Verification details</Link></section><div className="pharmacy-detail-grid"><section className="dashboard-section"><SectionHeading title="About this pharmacy" /><div className="info-panel"><p>Serving the neighborhood with friendly, knowledgeable care. Contact the pharmacy directly to confirm stock and opening hours before your visit.</p><div className="contact-row"><span><Clock3 size={16} /> Today's hours</span><b>{pharmacy.hours}</b></div><div className="contact-row"><span><MapPin size={16} /> Address</span><b>{pharmacy.address}</b></div><div className="contact-row"><span>Phone</span><a href={`tel:${pharmacy.phone}`}>{pharmacy.phone}</a></div></div></section><aside className="map-panel"><div className="map-grid"><div className="map-road road-one" /><div className="map-road road-two" /><div className="map-road road-three" /><div className="map-pin"><MapPin size={21} fill="currentColor" /></div><span className="map-neighborhood">{pharmacy.distance} away</span></div><a className="map-caption" href={`https://maps.google.com/?q=${encodeURIComponent(pharmacy.address)}`} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={14} /></a></aside></div><section className="dashboard-section"><SectionHeading title="Medicines listed here" /><div className="medicine-grid compact">{medicines.slice(0, 3).map((medicine) => <MedicineTile key={medicine.id} medicine={medicine} onClick={() => navigate(`/medicines/${medicine.id}`)} />)}</div></section></>
}

function ProfilePage() {
  const [profile, setProfile] = useState(getCustomerProfile)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  function updateProfile(field, value) {
    setSaved(false)
    setError('')
    setProfile((current) => ({ ...current, [field]: value }))
  }

  function submit(event) {
    event.preventDefault()
    if (!profile.firstName.trim() || !profile.lastName.trim()) {
      setError('Please enter your first and last name.')
      return
    }
    saveCustomerProfile(profile)
    setSaved(true)
  }

  const initials = `${profile.firstName.trim()[0] || ''}${profile.lastName.trim()[0] || ''}`.toUpperCase()
  return <><PageHeading eyebrow="ACCOUNT SETTINGS" title="Your profile" description="Keep your contact details and preferences up to date." action={<button type="submit" form="customer-profile-form" className="button primary">Save changes</button>} /><div className="profile-layout"><aside className="profile-summary"><span className="profile-avatar">{initials || 'JR'}</span><h2>{profile.firstName} {profile.lastName}</h2><p>Customer since November 2026</p><StatusPill>Active account</StatusPill></aside><form id="customer-profile-form" className="settings-form" onSubmit={submit}><SectionHeading title="Personal information" /><div className="form-grid"><label>First name<input name="firstName" value={profile.firstName} onChange={(event) => updateProfile('firstName', event.target.value)} required /></label><label>Last name<input name="lastName" value={profile.lastName} onChange={(event) => updateProfile('lastName', event.target.value)} required /></label><label>Email address<input name="email" type="email" value={profile.email} onChange={(event) => updateProfile('email', event.target.value)} required /></label><label>Phone number<input name="phone" type="tel" value={profile.phone} onChange={(event) => updateProfile('phone', event.target.value)} /></label><label className="full-field">Home neighborhood<input name="neighborhood" value={profile.neighborhood} onChange={(event) => updateProfile('neighborhood', event.target.value)} /></label></div><div className="settings-separator" /><SectionHeading title="Preferences" /><label className="preference-row"><span><strong>Price alerts</strong><small>Let me know when a listed medicine price changes.</small></span><input type="checkbox" checked={profile.priceAlerts} onChange={(event) => updateProfile('priceAlerts', event.target.checked)} /></label><label className="preference-row"><span><strong>Nearby pharmacy updates</strong><small>Receive updates from pharmacies near you.</small></span><input type="checkbox" checked={profile.pharmacyUpdates} onChange={(event) => updateProfile('pharmacyUpdates', event.target.checked)} /></label>{error && <p className="form-success" role="alert">{error}</p>}{saved && <p className="form-success" role="status">Your changes have been saved.</p>}<button type="submit" className="button primary mobile-save">Save changes</button></form></div></>
}

export default function CustomerPages({ page }) {
  if (page === 'home') return <HomePage />
  if (page === 'medicines' || page === 'results') return <MedicineList page={page} />
  if (page === 'medicine-detail') return <MedicineDetail />
  if (page === 'comparison') return <PriceComparison />
  if (page === 'pharmacies') return <PharmaciesPage />
  if (page === 'pharmacy-detail') return <PharmacyDetail />
  if (page === 'pharmacy-verification') return <PharmacyDetail verification />
  if (page === 'profile') return <ProfilePage />
  return <EmptyState title="Page not found">Try another page from the navigation.</EmptyState>
}