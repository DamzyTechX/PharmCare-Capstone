import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { isValidPhoneNumber } from 'libphonenumber-js'
import { ArrowRight, ArrowUpRight, BadgeCheck, Clock3, Droplets, Heart, HeartPulse, MapPin, Minus, PackageCheck, PackagePlus, Pill, Plus, Search, ShieldCheck, ShoppingBag, ShoppingCart, SlidersHorizontal, Star, Stethoscope, Trash2, TrendingDown } from 'lucide-react'
import { medicines, pharmacies as demoPharmacies, priceOffers } from '../../data/mockData.js'
import { addToCart as addToCartService, clearCart as clearCartService, createDemoOrder, getCart, getCustomerProfile, getDemoLocationCoordinates, getFavoriteIds, getListingStatus, getPublicPharmacyOverrides, getRecentOrders, getRecentlyViewedIds, recordRecentlyViewed, removeFromCart as removeFromCartService, saveCustomerProfile, saveDemoLocationCoordinates, toggleFavorite as toggleFavoriteService, updateCartQuantity as updateCartQuantityService } from '../../services/mockApi.js'

const publicPharmacyOverrides = getPublicPharmacyOverrides()
const pharmacies = demoPharmacies.map((pharmacy) => pharmacy.id === 'p1'
  ? { ...pharmacy, ...publicPharmacyOverrides, address: 'Demo location — not verified for Nigeria', coordinates: null, source: 'demo', verified: false, rating: null, reviews: null, hours: null, phone: null }
  : pharmacy)
const paymentMethodLabels = { online_payment: 'Online Payment', card: 'Debit / Credit Card', bank_transfer: 'Bank Transfer', ussd: 'USSD', pay_on_delivery: 'Pay on Delivery' }
function PaymentStatus({ value }) {
  const status = getPaymentStatus(value)
  return <span className={`payment-status-badge payment-status-${status.toLowerCase().replaceAll(' ', '-')}`}>{status}</span>
}
import { CheckItem, EmptyState, MedicineTile, PageHeading, PharmacyMark, ProductImage, QuickViewModal, SectionHeading, StatusPill, VerifiedMark } from '../../components/UI.jsx'
import { formatNaira } from '../../utils/formatCurrency.js'
import PharmacyMap from './PharmacyMap.jsx'
import DeliveryLocationPicker from './DeliveryLocationPicker.jsx'
import CheckoutPayment from '../../components/CheckoutPayment.jsx'
import { getPaymentStatus, paymentService } from '../../services/paymentService.js'
import { distanceInMiles, isInNigeria, isNigerianPharmacy, isNigerianPharmacyAddress, NIGERIAN_STATES } from '../../utils/geo.js'
import useOrderConfirmation from '../../hooks/useOrderConfirmation.js'
import { clearPendingOrder, customerProfileToDelivery, getPendingOrder, hasSavedDeliveryDetails, savePendingOrder } from '../../utils/checkout.js'

function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState(getFavoriteIds)
  function toggleFavorite(medicineId) {
    setFavoriteIds(toggleFavoriteService(medicineId))
  }
  return { favoriteIds, toggleFavorite }
}

function useCart() {
  const [cart, setCart] = useState(getCart)
  const [notice, setNotice] = useState('')
  function addToCart(medicine, quantity = 1, pharmacyId, price) {
    const lowestOffer = priceOffers.filter((offer) => offer.medicineId === medicine.id && getListingStatus(offer.pharmacyId) === 'Visible').sort((first, second) => first.price - second.price)[0]
    if (price === undefined && !lowestOffer) {
      setNotice(`${medicine.name} has no available pharmacy offers.`)
      return
    }
    const selectedPharmacyId = pharmacyId || lowestOffer?.pharmacyId
    const selectedPrice = price ?? lowestOffer.price
    if (!selectedPharmacyId || !Number.isFinite(Number(selectedPrice))) return
    setCart(addToCartService({ medicineId: medicine.id, pharmacyId: selectedPharmacyId, price: selectedPrice, quantity }))
    setNotice(`${medicine.name} added to cart.`)
  }
  function updateQuantity(medicineId, pharmacyId, quantity) {
    setCart(updateCartQuantityService(medicineId, pharmacyId, quantity))
    setNotice('Cart quantity updated. Changes are saved in this browser only.')
  }
  function removeItem(medicineId, pharmacyId) {
    setCart(removeFromCartService(medicineId, pharmacyId))
    setNotice('Item removed from your cart.')
  }
  function clear() {
    setCart(clearCartService())
  }
  return { cart, notice, setNotice, addToCart, updateQuantity, removeItem, clear }
}

const categoryItems = [
  { label: 'Pain Relief', icon: Pill },
  { label: 'Vitamins and Supplements', icon: HeartPulse },
  { label: 'Antibiotic', icon: ShieldCheck },
  { label: 'Cough and Cold', icon: Droplets },
  { label: 'First Aid', icon: PackagePlus },
  { label: 'Medical Equipment', icon: Stethoscope },
  { label: 'Personal Care', icon: ShoppingBag },
]

function CategoryStrip() {
  return <section className="category-section"><SectionHeading title="Shop by category" /><div className="category-grid">{categoryItems.map(({ label, icon: Icon }) => <Link key={label} className="category-card" to={`/medicines?category=${encodeURIComponent(label)}`}><span><Icon size={22} /></span><strong>{label}</strong><ArrowRight size={15} /></Link>)}</div></section>
}

function ProductSection({ title, products, favoriteIds, toggleFavorite, addToCart, setQuickView, navigate }) {
  return <section className="dashboard-section product-section"><SectionHeading title={title} action={<Link className="inline-link" to="/medicines">View all <ArrowRight size={15} /></Link>} /><div className="medicine-grid compact">{products.map((medicine) => <MedicineTile key={medicine.id} medicine={medicine} favourite={favoriteIds.includes(medicine.id)} onFavourite={() => toggleFavorite(medicine.id)} onQuickView={() => setQuickView(medicine)} onAddToCart={() => addToCart(medicine)} onClick={() => navigate(`/medicines/${medicine.id}`)} />)}</div></section>
}

function PharmacyCard({ pharmacy, onShowOnMap, distance, selected = false }) {
  return (
    <article className={`pharmacy-card ${selected ? 'map-selected-pharmacy' : ''}`}>
      <PharmacyMark pharmacy={pharmacy} />
      <div className="pharmacy-card-main">
        <div className="pharmacy-name-row"><Link to={`/pharmacies/${pharmacy.id}`}><strong>{pharmacy.name}</strong></Link><VerifiedMark /></div>
        <span><MapPin size={14} />{pharmacy.address}</span>
        <div className="pharmacy-card-meta"><span><Star size={13} fill="currentColor" /> {pharmacy.rating} <small>({pharmacy.reviews})</small></span><i /><span>{distance ?? 'Distance unavailable'}</span><i /><span className="open-now"><span />{pharmacy.hours}</span></div>
      </div>
      {onShowOnMap && <button type="button" className="map-focus-button" onClick={() => onShowOnMap(pharmacy.id)} aria-pressed={selected}>Show on map</button>}
      <Link to={`/pharmacies/${pharmacy.id}`} className="icon-button card-arrow" aria-label={`View ${pharmacy.name}`}><ArrowUpRight size={17} /></Link>
    </article>
  )
}

function HomePage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [quickView, setQuickView] = useState(null)
  const { favoriteIds, toggleFavorite } = useFavorites()
  const { cart, notice, setNotice, addToCart } = useCart()
  const [profile] = useState(getCustomerProfile)
  const [recentOrders] = useState(getRecentOrders)
  const [recentlyViewedIds] = useState(getRecentlyViewedIds)
  const visiblePharmacies = pharmacies.filter((pharmacy) => getListingStatus(pharmacy.id) === 'Visible' && isNigerianPharmacy(pharmacy))
  const savedMedicines = favoriteIds.map((id) => medicines.find((medicine) => medicine.id === id)).filter(Boolean)
  const recentlyViewed = recentlyViewedIds.map((id) => medicines.find((medicine) => medicine.id === id)).filter(Boolean)
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const profileInitials = `${profile.firstName.trim()[0] || ''}${profile.lastName.trim()[0] || ''}`.toUpperCase()
  function search(event) {
    event.preventDefault()
    navigate(`/search-results?q=${encodeURIComponent(query)}`)
  }
  return (
    <>
      <section className="home-hero">
        <div className="hero-copy"><span className="eyebrow"><span className="eyebrow-dot" /> MEDICINE PRICE COMPARISON IN NIGERIA</span><h1>Compare medicine prices.<br /><em>Choose with confidence.</em></h1><p>Compare the same medicine across pharmacy offers, then discover nearby pharmacies with verified Nigerian locations.</p><form className="hero-search" onSubmit={search}><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Medicine name, brand, or strength" aria-label="Search medicines" /><button type="submit">Find medicine <ArrowRight size={15} /></button></form><div className="hero-reassurance"><ShieldCheck size={15} /><span>Compare exact strength and pack-size listings</span><i /> Prices shown in Nigerian naira</div></div>
        <div className="hero-image" role="img" aria-label="Pharmacist helping a customer"><div className="hero-photo-caption"><span><span className="live-dot" /> NIGERIAN PHARMACY DISCOVERY</span><strong>Good care, right around the corner.</strong></div><Link className="hero-image-note" to="/price-comparison"><span className="hero-note-icon"><TrendingDown size={17} /></span><span><b>Compare offers</b><small>for the same medicine</small></span><ArrowUpRight size={16} /></Link></div>
        <div className="hero-index"><span>01</span> / 03</div>
      </section>
      <CategoryStrip />
      {notice && <div className="notice-bar"><ShoppingCart size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
      <ProductSection title="Top Selling Products" products={medicines.slice(0, 4)} favoriteIds={favoriteIds} toggleFavorite={toggleFavorite} addToCart={addToCart} setQuickView={setQuickView} navigate={navigate} />
      <ProductSection title="Featured Products" products={[medicines[2], medicines[6], medicines[7], medicines[8]]} favoriteIds={favoriteIds} toggleFavorite={toggleFavorite} addToCart={addToCart} setQuickView={setQuickView} navigate={navigate} />
      <ProductSection title="Recently Added Products" products={[...medicines].reverse().slice(0, 4)} favoriteIds={favoriteIds} toggleFavorite={toggleFavorite} addToCart={addToCart} setQuickView={setQuickView} navigate={navigate} />
      <ProductSection title="Popular Healthcare Products" products={[medicines[0], medicines[1], medicines[4], medicines[9]]} favoriteIds={favoriteIds} toggleFavorite={toggleFavorite} addToCart={addToCart} setQuickView={setQuickView} navigate={navigate} />
      <ProductSection title="Recommended Products" products={[medicines[3], medicines[5], medicines[7], medicines[8]]} favoriteIds={favoriteIds} toggleFavorite={toggleFavorite} addToCart={addToCart} setQuickView={setQuickView} navigate={navigate} />
      <section className="customer-dashboard-grid" aria-label="Customer dashboard">
        <section className="customer-dashboard-card customer-dashboard-card-wide">
          <SectionHeading title="Recent orders" action={<Link className="inline-link" to="/orders">View order history <ArrowRight size={15} /></Link>} />
          {recentOrders.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>ORDER</th><th>ITEMS</th><th>DATE</th><th>TOTAL</th><th>TYPE</th></tr></thead><tbody>{recentOrders.slice(0, 5).map((order) => {
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
            const itemNames = order.items.map((item) => medicines.find((medicine) => medicine.id === item.medicineId)?.name).filter(Boolean)
            return <tr key={order.id}><td><Link to={`/orders/${encodeURIComponent(order.id)}`}><strong>{order.id}</strong></Link></td><td><strong>{itemCount} items</strong><span className="table-subline">{itemNames.join(', ')}</span></td><td>{new Date(order.createdAt).toLocaleDateString()}</td><td>{formatNaira(order.total)}</td><td><StatusPill>{order.status}</StatusPill></td></tr>
          })}</tbody></table></div> : <p className="customer-dashboard-empty">Orders placed from this account will appear here.</p>}
          <p className="data-footnote">Order requests remain on this device until live order submission is connected.</p>
        </section>
        <aside className="cart-summary customer-dashboard-card">
          <h2>Shopping cart</h2>
          <div><span>Items</span><strong>{cartCount}</strong></div>
          <div><span>Subtotal</span><strong>{formatNaira(cartTotal)}</strong></div>
          <div><span>Total</span><strong>{formatNaira(cartTotal)}</strong></div>
          <p>Sample prices only; no extra fees are applied in this demo.</p>
          <Link className="button primary" to={cartCount ? '/cart' : '/medicines'}>{cartCount ? 'Review cart' : 'Browse medicines'} <ArrowRight size={16} /></Link>
        </aside>
        <section className="customer-dashboard-card">
          <div className="section-heading"><h2>Saved medicines</h2><Link className="inline-link" to="/medicines">Find more <ArrowRight size={15} /></Link></div>
          {savedMedicines.length ? <div className="medicine-grid compact">{savedMedicines.slice(0, 2).map((medicine) => <MedicineTile key={medicine.id} medicine={medicine} favourite onFavourite={() => toggleFavorite(medicine.id)} onQuickView={() => setQuickView(medicine)} onAddToCart={() => addToCart(medicine)} onClick={() => navigate(`/medicines/${medicine.id}`)} />)}</div> : <p className="customer-dashboard-empty">Save a medicine with the heart button to see it here.</p>}
        </section>
        <section className="customer-dashboard-card">
          <div className="section-heading"><h2>Recently viewed</h2><Link className="inline-link" to="/medicines">Browse all <ArrowRight size={15} /></Link></div>
          {recentlyViewed.length ? <div className="medicine-grid compact">{recentlyViewed.slice(0, 2).map((medicine) => <MedicineTile key={medicine.id} medicine={medicine} favourite={favoriteIds.includes(medicine.id)} onFavourite={() => toggleFavorite(medicine.id)} onQuickView={() => setQuickView(medicine)} onAddToCart={() => addToCart(medicine)} onClick={() => navigate(`/medicines/${medicine.id}`)} />)}</div> : <p className="customer-dashboard-empty">Medicine details you visit will appear here.</p>}
        </section>
        <section className="customer-dashboard-card customer-profile-card">
          <div className="section-heading"><h2>Customer profile</h2><Link className="inline-link" to="/profile">Edit profile <ArrowRight size={15} /></Link></div>
          <div className="customer-profile-preview"><span className="profile-avatar">{profileInitials || '?'}</span><div><strong>{profile.firstName} {profile.lastName}</strong><span>{profile.email}</span><small>{['Nigeria', profile.state, profile.city, profile.neighborhood].filter(Boolean).join(' · ')}</small></div></div>
        </section>
      </section>
      <section className="home-lower-grid">
        <div className="dashboard-section nearby-section"><SectionHeading title="Your nearby pharmacies" action={<Link className="inline-link" to="/pharmacies">View all <ArrowRight size={15} /></Link>} />{visiblePharmacies.length ? visiblePharmacies.slice(0, 2).map((pharmacy) => <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} />) : <p className="customer-dashboard-empty">Nearby results appear when pharmacies have verified Nigerian addresses and coordinates. <Link to="/pharmacies">Explore pharmacy discovery</Link></p>}</div>
        <aside className="care-note"><span className="care-note-icon"><Heart size={18} /></span><span className="eyebrow">A LITTLE REMINDER</span><h3>Your health, at your pace.</h3><p>For advice about a medicine, a local pharmacist can help you make an informed choice.</p><Link to="/pharmacies">Meet your local pharmacists <ArrowRight size={14} /></Link><div className="care-note-art">Rx</div></aside>
      </section>
      <div className="disclaimer"><ShieldCheck size={15} /><span>PharmCare shares pharmacy-provided information and does not replace professional medical advice.</span><Link to="/pharmacies">Learn more</Link></div>
      <QuickViewModal medicine={quickView} favourite={quickView ? favoriteIds.includes(quickView.id) : false} onFavourite={() => quickView && toggleFavorite(quickView.id)} onAddToCart={() => quickView && addToCart(quickView)} onClose={() => setQuickView(null)} />
    </>
  )
}

const categoryLabels = {
  'Pain relief': 'Pain Relief',
  Vitamins: 'Vitamins and Supplements',
  'Cold & cough': 'Cough and Cold',
  'First aid': 'First Aid',
  'Medical devices': 'Medical Equipment',
  'Protective care': 'Personal Care',
}
const categoryLabel = (category) => categoryLabels[category] || category
const availabilityOptions = ['All availability', 'In stock', 'Low stock']
const sortOptions = ['featured', 'low', 'high']

function MedicineList({ page }) {
  const navigate = useNavigate()
  const [quickView, setQuickView] = useState(null)
  const { requestOrder, confirmationModal } = useOrderConfirmation()
  const [searchParams, setSearchParams] = useSearchParams()
  const categories = useMemo(() => ['All products', ...new Set(medicines.map((medicine) => categoryLabel(medicine.category))), 'Favourites'], [])
  const brands = useMemo(() => ['All brands', ...new Set(medicines.map((medicine) => medicine.brand))], [])
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const requestedCategory = searchParams.get('category')
  const category = categories.includes(requestedCategory) ? requestedCategory : 'All products'
  const requestedBrand = searchParams.get('brand')
  const brand = brands.includes(requestedBrand) ? requestedBrand : 'All brands'
  const requestedAvailability = searchParams.get('availability')
  const availability = availabilityOptions.includes(requestedAvailability) ? requestedAvailability : 'All availability'
  const requestedSort = searchParams.get('sort')
  const sort = sortOptions.includes(requestedSort) ? requestedSort : 'featured'
  const { favoriteIds, toggleFavorite } = useFavorites()
  const { notice, setNotice, addToCart } = useCart()
  const filtered = medicines.filter((medicine) => `${medicine.name} ${medicine.brand} ${medicine.strength} ${medicine.category}`.toLowerCase().includes(query.toLowerCase()) && (category === 'All products' || category === 'Favourites' ? category !== 'Favourites' || favoriteIds.includes(medicine.id) : categoryLabel(medicine.category) === category) && (brand === 'All brands' || medicine.brand === brand) && (availability === 'All availability' || medicine.availability === availability))
  const sorted = [...filtered].sort((first, second) => sort === 'low' ? first.price - second.price : sort === 'high' ? second.price - first.price : 0)
  function clearFilters() {
    setQuery('')
    setSearchParams({})
  }
  function submit(event) {
    event.preventDefault()
    setSearchParams({ q: query, ...(category !== 'All products' ? { category } : {}), ...(brand !== 'All brands' ? { brand } : {}), ...(availability !== 'All availability' ? { availability } : {}), ...(sort !== 'featured' ? { sort } : {}) })
  }
  return (
    <>
      <PageHeading eyebrow="MEDICINE DIRECTORY" title={page === 'results' ? 'Search results' : 'Find a medicine'} description={page === 'results' && query ? `Showing local options for “${query}”.` : 'Explore common medicines and check local availability.'} />
      <form className="directory-search" onSubmit={submit}><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by medicine, brand, or strength" aria-label="Search medicines" /><button className="button primary">Search</button></form>
      <div className="directory-toolbar"><div className="filter-tabs" role="group" aria-label="Filter by category">{categories.map((item) => <button key={item} type="button" className={category === item ? 'selected' : ''} onClick={() => setSearchParams({ q: query, ...(item !== 'All products' ? { category: item } : {}), ...(brand !== 'All brands' ? { brand } : {}), ...(availability !== 'All availability' ? { availability } : {}), ...(sort !== 'featured' ? { sort } : {}) })}>{item}</button>)}</div><label className="product-sort"><span>Brand</span><select value={brand} onChange={(event) => setSearchParams({ q: query, ...(category !== 'All products' ? { category } : {}), ...(event.target.value !== 'All brands' ? { brand: event.target.value } : {}), ...(availability !== 'All availability' ? { availability } : {}), ...(sort !== 'featured' ? { sort } : {}) })}>{brands.map((item) => <option key={item}>{item}</option>)}</select></label><label className="product-sort"><span>Availability</span><select value={availability} onChange={(event) => setSearchParams({ q: query, ...(category !== 'All products' ? { category } : {}), ...(brand !== 'All brands' ? { brand } : {}), ...(event.target.value !== 'All availability' ? { availability: event.target.value } : {}), ...(sort !== 'featured' ? { sort } : {}) })}>{availabilityOptions.map((item) => <option key={item}>{item}</option>)}</select></label><label className="product-sort"><span>Sort</span><select value={sort} onChange={(event) => setSearchParams({ q: query, ...(category !== 'All products' ? { category } : {}), ...(brand !== 'All brands' ? { brand } : {}), ...(availability !== 'All availability' ? { availability } : {}), ...(event.target.value !== 'featured' ? { sort: event.target.value } : {}) })}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label><span className="results-count"><SlidersHorizontal size={15} /> {sorted.length} medicines</span></div>
      {notice && <div className="notice-bar"><ShoppingCart size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
      {sorted.length ? <div className="medicine-grid">{sorted.map((medicine) => <MedicineTile key={medicine.id} medicine={medicine} favourite={favoriteIds.includes(medicine.id)} onFavourite={() => toggleFavorite(medicine.id)} onQuickView={() => setQuickView(medicine)} onAddToCart={() => addToCart(medicine)} onOrderNow={(offer) => requestOrder(medicine, offer)} onClick={() => navigate(`/medicines/${medicine.id}`)} />)}</div> : <EmptyState title="No medicines found">Try a different name, brand, category, or favourite. <button type="button" className="button secondary small-button" onClick={clearFilters}>Clear filters</button></EmptyState>}
      <p className="data-footnote">Availability and pricing are sample information for demonstration.</p>
      {confirmationModal}
      <QuickViewModal medicine={quickView} favourite={quickView ? favoriteIds.includes(quickView.id) : false} onFavourite={() => quickView && toggleFavorite(quickView.id)} onAddToCart={() => quickView && addToCart(quickView)} onClose={() => setQuickView(null)} />
    </>
  )
}

function MedicineDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { requestOrder, confirmationModal } = useOrderConfirmation()
  const { favoriteIds, toggleFavorite } = useFavorites()
  const { notice, setNotice, addToCart } = useCart()
  const medicine = medicines.find((item) => item.id === id)
  useEffect(() => {
    if (medicine) recordRecentlyViewed(medicine.id)
  }, [medicine])
  if (!medicine) return <><PageHeading eyebrow="MEDICINE DIRECTORY" title="Medicine not found" description="This medicine is not available in the demo catalog." /><EmptyState title="Unknown medicine">The medicine link may be outdated or incomplete. <Link to="/medicines">Browse the medicine directory</Link></EmptyState></>
  const offers = priceOffers.filter((offer) => offer.medicineId === medicine.id && getListingStatus(offer.pharmacyId) === 'Visible').sort((a, b) => a.price - b.price)
  const orderNow = (offer) => requestOrder(medicine, { ...offer, pharmacy: pharmacies.find((item) => item.id === offer.pharmacyId) })
  return <>
    <div className="back-row"><Link to="/medicines">← Back to medicines</Link><span>Medicine details</span></div>
    {notice && <div className="notice-bar"><ShoppingCart size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
    <section className="detail-top">
      <div className={`detail-art medicine-art ${medicine.color}`}><ProductImage medicine={medicine} /><i /></div>
      <div className="detail-copy">
        <div className="eyebrow">{medicine.category.toUpperCase()}</div><h1>{medicine.name}</h1>
        <div className="detail-subtitle">{medicine.brand} <i /> {medicine.strength} <i /> {medicine.form} <i /> {medicine.packSize}</div>
        <div className="detail-price"><small>{offers.length ? (pharmacies.find((item) => item.id === offers[0].pharmacyId)?.source === 'demo' ? 'Lowest demo-listed price' : 'Lowest pharmacy offer') : 'Price unavailable'}</small><strong>{offers.length ? formatNaira(offers[0].price) : '—'}</strong></div>
        <p>{medicine.description}</p>
        <div className="detail-meta"><span><PackageCheck size={16} /> {offers.length} pharmacy offers</span><span><ShieldCheck size={16} /> Confirm availability with pharmacy</span></div>
        <div className="detail-actions"><button className="button secondary" onClick={() => navigate(`/price-comparison?medicine=${encodeURIComponent(medicine.id)}`)}>Compare Prices <ArrowRight size={16} /></button><button type="button" className="button primary" onClick={() => addToCart(medicine)} disabled={!offers.length}><ShoppingCart size={16} /> Add to Cart</button><button type="button" className="button primary" onClick={() => offers[0] && orderNow(offers[0])} disabled={!offers.length}>Order Now <ArrowRight size={16} /></button><button type="button" className="button secondary" aria-pressed={favoriteIds.includes(medicine.id)} onClick={() => toggleFavorite(medicine.id)}><Heart size={16} fill={favoriteIds.includes(medicine.id) ? 'currentColor' : 'none'} /> {favoriteIds.includes(medicine.id) ? 'Saved' : 'Add to favourites'}</button></div>
      </div>
      <aside className="safety-note"><ShieldCheck size={18} /><strong>Dosage information</strong><p>{medicine.strength} · {medicine.form} · {medicine.packSize}. Follow the package directions and advice from your healthcare professional.</p></aside>
    </section>
    <section className="dashboard-section"><SectionHeading title="Available pharmacy offers" action={<Link to={`/price-comparison?medicine=${encodeURIComponent(medicine.id)}`} className="inline-link">Compare all prices <ArrowRight size={14} /></Link>} />
      {offers.length ? <div className="offer-list">{offers.map((offer) => { const pharmacy = pharmacies.find((item) => item.id === offer.pharmacyId); if (!pharmacy) return null; return <article key={offer.pharmacyId} className="offer-row medicine-detail-offer-row"><PharmacyMark pharmacy={pharmacy} size="small" /><div className="medicine-detail-offer-copy"><Link to={`/pharmacies/${pharmacy.id}`}><strong>{pharmacy.name}</strong></Link><small>{pharmacy.source === 'demo' ? `Demo listing · location unverified · sample ${offer.stock.toLowerCase()}` : `${pharmacy.address} · ${offer.stock}`}</small></div><strong className="medicine-detail-offer-price">{formatNaira(offer.price)}</strong><button type="button" className="button secondary small-button" onClick={() => addToCart(medicine, 1, offer.pharmacyId, offer.price)}><ShoppingCart size={14} /> Add to Cart</button><button type="button" className="button primary small-button" onClick={() => orderNow(offer)}>Order Now</button></article> })}</div> : <EmptyState title="No pharmacy offers available">There are no visible offers for this medicine right now. No prices are estimated.</EmptyState>}
    </section>
    {confirmationModal}
  </>
}
function PriceComparison() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { requestOrder, confirmationModal } = useOrderConfirmation()
  const { notice, setNotice, addToCart } = useCart()
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [priceFilter, setPriceFilter] = useState('all')
  const [locationFilter, setLocationFilter] = useState('all')
  const requestedId = searchParams.get('medicine')
  const requestedMedicine = medicines.find((medicine) => medicine.id === requestedId)
  const selectedId = requestedMedicine?.id || (requestedId ? '' : 'm1')
  const selected = medicines.find((medicine) => medicine.id === selectedId)
  const offers = selected ? priceOffers.filter((offer) => offer.medicineId === selectedId && getListingStatus(offer.pharmacyId) === 'Visible').sort((a, b) => a.price - b.price) : []
  const locations = [...new Set(offers.map((offer) => pharmacies.find((pharmacy) => pharmacy.id === offer.pharmacyId)).filter(isNigerianPharmacyAddress).map((pharmacy) => pharmacy.location).filter(Boolean))]
  const comparisonOffers = offers.filter((offer) => {
    const pharmacy = pharmacies.find((item) => item.id === offer.pharmacyId)
    const available = !/out of stock|unavailable/i.test(offer.stock)
    const priceMatches = priceFilter === 'all' || (priceFilter === 'under-1000' && offer.price < 1000) || (priceFilter === '1000-5000' && offer.price >= 1000 && offer.price <= 5000) || (priceFilter === '5000-plus' && offer.price > 5000)
    const availabilityMatches = availabilityFilter === 'all' || (availabilityFilter === 'available' ? available : !available)
    return priceMatches && availabilityMatches && (locationFilter === 'all' || pharmacy?.location === locationFilter)
  })
  function select(event) {
    setSearchParams({ medicine: event.target.value })
  }
  const saving = comparisonOffers.length > 1 ? comparisonOffers.at(-1).price - comparisonOffers[0].price : 0
  return (
    <>
      <PageHeading eyebrow="NIGERIAN MEDICINE PRICE COMPARISON" title="Compare prices" description="Compare offers for the same medicine, strength, form, and pack size. Sample listings are clearly identified." />
      {notice && <div className="notice-bar"><ShoppingCart size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
      <div className="comparison-select"><label htmlFor="compare-medicine">MEDICINE</label><select id="compare-medicine" value={selectedId} onChange={select}>{medicines.map((medicine) => <option key={medicine.id} value={medicine.id}>{medicine.name} · {medicine.strength} · {medicine.packSize}</option>)}</select><span>Filter offers</span><select aria-label="Filter by availability" value={availabilityFilter} onChange={(event) => setAvailabilityFilter(event.target.value)}><option value="all">All availability</option><option value="available">In stock / sample in stock</option><option value="unavailable">Out of stock</option></select><select aria-label="Filter by price" value={priceFilter} onChange={(event) => setPriceFilter(event.target.value)}><option value="all">Any price</option><option value="under-1000">Under ₦1,000</option><option value="1000-5000">₦1,000–₦5,000</option><option value="5000-plus">Over ₦5,000</option></select><select aria-label="Filter by Nigerian location" value={locationFilter} onChange={(event) => setLocationFilter(event.target.value)}><option value="all">All Nigerian locations</option>{locations.map((place) => <option key={place} value={place}>{place}</option>)}</select></div>
      {!selected && <EmptyState title="Medicine not found">Choose a medicine from the list or <Link to="/medicines">browse the directory</Link>.</EmptyState>}
      {selected && <><div className="comparison-summary"><div className={`summary-medicine ${selected.color}`}><ProductImage medicine={selected} /></div><div><span className="eyebrow">LOWEST DEMO-LISTED PRICE</span><h2>{selected.name} <small>{selected.strength} · {selected.packSize}</small></h2><p>{comparisonOffers.length} illustrative offers · Nigerian pharmacy locations unverified</p></div><div className="summary-price"><span>FROM (SAMPLE)</span><strong>{comparisonOffers[0] ? formatNaira(comparisonOffers[0].price) : '—'}</strong></div><div className="savings"><TrendingDown size={16} /><span>Demo price range<br /><b>{formatNaira(saving)}</b></span></div></div>
      <div className="dashboard-section comparison-results"><SectionHeading title="Pharmacy offers (demo data)" /><div className="comparison-table-wrap"><table className="data-table"><thead><tr><th>PHARMACY</th><th>AVAILABILITY</th><th>LOCATION</th><th>PRICE</th><th /></tr></thead><tbody>{comparisonOffers.map((offer, index) => { const pharmacy = pharmacies.find((item) => item.id === offer.pharmacyId); if (!pharmacy) return null; return <tr key={pharmacy.id}><td><div className="table-pharmacy"><PharmacyMark pharmacy={pharmacy} size="small" /><span><Link to={`/pharmacies/${pharmacy.id}`}>{pharmacy.name}</Link>{index === 0 && <small className="best-price"><TrendingDown size={12} /> Lowest demo-listed price</small>}</span></div></td><td><StatusPill>Sample: {offer.stock} (unverified)</StatusPill></td><td>Location not verified<small className="table-subline">Distance unavailable</small></td><td className="price-cell">{formatNaira(offer.price)}</td><td className="comparison-offer-actions"><button type="button" className="button small-button secondary" onClick={() => addToCart(selected, 1, offer.pharmacyId, offer.price)}><ShoppingCart size={14} /> Add (demo)</button><button type="button" className="button small-button primary" onClick={() => requestOrder(selected, { ...offer, pharmacy })}>Order Now (demo)</button><Link className="table-action" to={`/pharmacies/${pharmacy.id}`}>View</Link></td></tr> })}</tbody></table>{offers.length === 0 ? <EmptyState title="No pharmacy offers available">No pharmacy in the demo directory currently lists this medicine.</EmptyState> : comparisonOffers.length === 0 && <EmptyState title="No offers match these filters">Adjust the availability, price, or Nigerian location filters.</EmptyState>}</div></div>{confirmationModal}</>}
      <div className="disclaimer"><ShieldCheck size={15} /><span>These sample pharmacy offers are illustrative. Confirm current prices and availability directly with the pharmacy.</span></div>
    </>
  )
}

function PharmaciesPage() {
  const [query, setQuery] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [selectedId, setSelectedId] = useState('p1')
  const [location, setLocation] = useState(getDemoLocationCoordinates)
  const filtered = pharmacies.filter((pharmacy) => isNigerianPharmacy(pharmacy) && getListingStatus(pharmacy.id) === 'Visible' && `${pharmacy.name} ${pharmacy.address}`.toLowerCase().includes(submittedQuery.toLowerCase()))
  function selectNearbyLocation(next) {
    if (!isInNigeria(next)) return
    saveDemoLocationCoordinates(next)
    setLocation(next)
  }
  const visible = [...filtered].sort((first, second) => {
    if (!location) return 0
    const firstDistance = distanceInMiles(location, first)
    const secondDistance = distanceInMiles(location, second)
    if (firstDistance === null) return secondDistance === null ? 0 : 1
    if (secondDistance === null) return -1
    return firstDistance - secondDistance
  })
  const selectedIdInList = visible.some((item) => item.id === selectedId) ? selectedId : visible[0]?.id
  return <><PageHeading eyebrow="NIGERIA PHARMACY DISCOVERY" title="Nearby pharmacies" description="Explore Nigerian pharmacy listings with verified addresses and geographic coordinates." /><form className="directory-search" onSubmit={(event) => { event.preventDefault(); setSubmittedQuery(query.trim()) }}><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Nigerian pharmacy name or area" aria-label="Search Nigerian pharmacies" /><button className="button primary" type="submit">Find pharmacies</button>{submittedQuery && <button className="button secondary small-button" type="button" onClick={() => { setQuery(''); setSubmittedQuery('') }}>Clear</button>}</form><PharmacyMap pharmacies={visible} selectedId={selectedIdInList} onSelect={setSelectedId} location={location} onLocationChange={selectNearbyLocation} /><div className="pharmacy-list-heading"><strong>{visible.length} verified Nigerian pharmacies nearby</strong><span><SlidersHorizontal size={15} />{location ? ' Sorted from your selected Nigerian location' : 'Select your Nigerian location to calculate distance'}</span></div>{visible.length ? <div className="pharmacy-list">{visible.map((pharmacy) => <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} selected={pharmacy.id === selectedIdInList} distance={location && distanceInMiles(location, pharmacy) !== null ? `${(distanceInMiles(location, pharmacy) * 1.60934).toFixed(1)} km` : undefined} onShowOnMap={setSelectedId} />)}</div> : <EmptyState title="No verifiable Nigerian pharmacy locations yet">Demo pharmacy records do not include verified Nigerian addresses and coordinates, so they are not shown as nearby locations. Pharmacy results will appear when Nigerian location data is available.</EmptyState>}</>
}

function PharmacyDetail({ verification = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [quickView, setQuickView] = useState(null)
  const { favoriteIds, toggleFavorite } = useFavorites()
  const { notice, setNotice, addToCart } = useCart()
  const pharmacy = pharmacies.find((item) => item.id === id)
  if (!pharmacy) return <><PageHeading eyebrow="PHARMACY DIRECTORY" title="Pharmacy not found" description="This pharmacy is not available in the demo directory." /><EmptyState title="Unknown pharmacy">The pharmacy link may be outdated or incomplete. <Link to="/pharmacies">Browse nearby pharmacies</Link></EmptyState></>
  if (!isNigerianPharmacy(pharmacy)) return <><div className="back-row"><Link to="/pharmacies">← Nigerian pharmacy discovery</Link></div><PageHeading eyebrow="PHARMACY LOCATION UNVERIFIED" title={pharmacy.name} description="This demo pharmacy has no verified Nigerian address and coordinates." /><EmptyState title="Location not verified">This demo record remains available for clearly labelled sample price comparisons, but cannot be presented as a nearby Nigerian pharmacy.</EmptyState></>
  if (verification) return <><div className="back-row"><Link to={`/pharmacies/${pharmacy.id}`}>← Back to pharmacy</Link></div><PageHeading eyebrow="TRUST & TRANSPARENCY" title="Verification details" description="How PharmCare confirms pharmacy information." /><section className="verification-panel"><div className="verification-seal"><ShieldCheck size={27} /></div><div><StatusPill>Verified pharmacy</StatusPill><h2>{pharmacy.name}</h2><p>This pharmacy has completed PharmCare's sample verification review. Verification status is for demonstration only.</p></div></section><div className="verification-checks"><CheckItem>Business registration reviewed</CheckItem><CheckItem>Pharmacy license details reviewed</CheckItem><CheckItem>Address and contact information confirmed</CheckItem><CheckItem done={false}>Last reviewed: November 2026</CheckItem></div><div className="disclaimer"><ShieldCheck size={15} /><span>For the latest professional and licensing information, contact your local regulatory authority.</span></div></>
  return <><div className="back-row"><Link to="/pharmacies">← All pharmacies</Link></div>{notice && <div className="notice-bar"><ShoppingCart size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}<section className="pharmacy-profile-hero"><div className={`pharmacy-profile-mark ${pharmacy.color}`}>{pharmacy.initials}</div><div><div className="pharmacy-name-row"><h1>{pharmacy.name}</h1><VerifiedMark /></div><p><MapPin size={15} /> {pharmacy.address}</p><div className="pharmacy-card-meta"><span><Star size={13} fill="currentColor" /> {pharmacy.rating} <small>({pharmacy.reviews} reviews)</small></span><i /><span>{pharmacy.distance ?? 'Distance unavailable'}</span><i /><span className="open-now"><span />{pharmacy.hours}</span></div></div><Link className="button secondary" to={`/pharmacies/${pharmacy.id}/verification`}><BadgeCheck size={16} /> Verification details</Link></section><div className="pharmacy-detail-grid"><section className="dashboard-section"><SectionHeading title="About this pharmacy" /><div className="info-panel"><p>Serving the neighborhood with friendly, knowledgeable care. Contact the pharmacy directly to confirm stock and opening hours before your visit.</p><div className="contact-row"><span><Clock3 size={16} /> Today's hours</span><b>{pharmacy.hours}</b></div><div className="contact-row"><span><MapPin size={16} /> Address</span><b>{pharmacy.address}</b></div><div className="contact-row"><span>Phone</span><a href={`tel:${pharmacy.phone}`}>{pharmacy.phone}</a></div></div></section><aside className="map-panel"><div className="map-coordinate-status"><MapPin size={18} /><strong>Map coordinates unavailable</strong><span>The pharmacy has not provided an exact location.</span></div><a className="map-caption" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(pharmacy.address)}`} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={14} /></a></aside></div><section className="dashboard-section"><SectionHeading title="Medicines listed here" /><div className="medicine-grid compact">{medicines.slice(0, 3).map((medicine) => <MedicineTile key={medicine.id} medicine={medicine} favourite={favoriteIds.includes(medicine.id)} onFavourite={() => toggleFavorite(medicine.id)} onQuickView={() => setQuickView(medicine)} onAddToCart={() => addToCart(medicine)} onClick={() => navigate(`/medicines/${medicine.id}`)} />)}</div></section><QuickViewModal medicine={quickView} favourite={quickView ? favoriteIds.includes(quickView.id) : false} onFavourite={() => quickView && toggleFavorite(quickView.id)} onAddToCart={() => quickView && addToCart(quickView)} onClose={() => setQuickView(null)} /></>
}

function CartPage() {
  const { cart, notice, updateQuantity, removeItem } = useCart()
  const navigate = useNavigate()
  const cartItems = cart.map((item) => ({ item, medicine: medicines.find((entry) => entry.id === item.medicineId), pharmacy: pharmacies.find((entry) => entry.id === item.pharmacyId) })).filter(({ medicine, pharmacy }) => medicine && pharmacy)
  const subtotal = cartItems.reduce((sum, { item }) => sum + item.price * item.quantity, 0)
  const deliveryFee = 0
  const total = subtotal + deliveryFee
  function proceedToPayment() {
    const pendingOrder = savePendingOrder({
      items: cartItems.map(({ item }) => item),
      delivery: customerProfileToDelivery(getCustomerProfile()),
      fromCart: true,
      returnTo: '/cart',
    })
    navigate(hasSavedDeliveryDetails(pendingOrder.delivery) ? '/payment' : '/profile', {
      state: hasSavedDeliveryDetails(pendingOrder.delivery) ? pendingOrder : { pendingOrder },
    })
  }
  if (!cartItems.length) return <><PageHeading eyebrow="YOUR CART" title="Your cart is empty" description="Browse the marketplace and add products from any pharmacy." /><EmptyState title="No products in cart"><Link to="/medicines">Browse products</Link></EmptyState></>
  return <><PageHeading eyebrow="YOUR CART" title="Shopping cart" description={notice || 'Review quantities and pharmacy prices before payment.'} /><div className="cart-layout"><div className="cart-items">{cartItems.map(({ item, medicine, pharmacy }) => <article className="cart-item" key={`${item.medicineId}-${item.pharmacyId}`}><div className={`cart-item-image medicine-art ${medicine.color}`}><ProductImage medicine={medicine} /></div><div className="cart-item-copy"><strong>{medicine.name}</strong><span>{medicine.brand} · {medicine.strength} · {medicine.packSize}</span><small>{pharmacy.name} · {pharmacy.address}</small><b>{formatNaira(item.price)} each</b><span className="cart-line-subtotal">Subtotal: {formatNaira(item.price * item.quantity)}</span></div><div className="cart-item-actions"><div className="quantity-stepper"><button aria-label={`Decrease ${medicine.name} quantity`} onClick={() => updateQuantity(item.medicineId, item.pharmacyId, item.quantity - 1)}><Minus size={14} /></button><strong>{item.quantity}</strong><button aria-label={`Increase ${medicine.name} quantity`} onClick={() => updateQuantity(item.medicineId, item.pharmacyId, item.quantity + 1)}><Plus size={14} /></button></div><button type="button" className="button small-button secondary" onClick={() => removeItem(item.medicineId, item.pharmacyId)}><Trash2 size={14} /> Remove</button></div></article>)}<Link className="button secondary continue-shopping" to="/medicines">Continue shopping <ArrowRight size={15} /></Link></div><aside className="cart-summary"><h2>Cart summary</h2><div><span>Items</span><strong>{cartItems.reduce((sum, { item }) => sum + item.quantity, 0)}</strong></div><div><span>Subtotal</span><strong>{formatNaira(subtotal)}</strong></div><div><span>Delivery</span><strong>{deliveryFee ? formatNaira(deliveryFee) : 'Calculated at fulfillment'}</strong></div><div className="cart-total-row"><span>Total</span><strong>{formatNaira(total)}</strong></div><p>Delivery fees will be confirmed by the fulfillment service and are not included in this total.</p><button type="button" className="button primary" onClick={proceedToPayment}>Review and pay <ArrowRight size={16} /></button></aside></div></>
}

function PaymentPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const context = location.state?.pendingOrder || location.state || getPendingOrder()
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [paymentData, setPaymentData] = useState(null)
  const [paymentStatus, setPaymentStatus] = useState('Awaiting Payment')
  const [ussdProvider, setUssdProvider] = useState('')
  const [initializing, setInitializing] = useState(true)
  const [checkingStatus, setCheckingStatus] = useState(false)
  const [integrationError, setIntegrationError] = useState('')
  const [submittingOrder, setSubmittingOrder] = useState(false)
  const orderSubmissionStarted = useRef(false)
  const checkoutItems = useMemo(() => (context?.items || []).map((item) => ({
    item,
    medicine: medicines.find((entry) => entry.id === item.medicineId),
    pharmacy: pharmacies.find((entry) => entry.id === item.pharmacyId),
  })).filter(({ medicine, pharmacy }) => medicine && pharmacy), [context?.items])
  const subtotal = checkoutItems.reduce((sum, { item }) => sum + Number(item.price) * Number(item.quantity), 0)
  const deliveryFee = 0
  const total = subtotal + deliveryFee
  const delivery = useMemo(() => context?.delivery || customerProfileToDelivery(getCustomerProfile()), [context?.delivery])
  const supportsPayOnDelivery = checkoutItems.length > 0 && checkoutItems.every(({ pharmacy }) => pharmacy.paymentMethods?.includes('pay_on_delivery'))
  const requestPayload = useMemo(() => ({
    method: paymentMethod,
    providerId: paymentMethod === 'ussd' ? ussdProvider || null : null,
    amount: total,
    currency: 'NGN',
    items: checkoutItems.map(({ item }) => ({ medicineId: item.medicineId, pharmacyId: item.pharmacyId, quantity: item.quantity, unitPrice: item.price })),
    delivery,
  }), [paymentMethod, ussdProvider, total, checkoutItems, delivery])

  useEffect(() => {
    if (!checkoutItems.length || paymentMethod === 'pay_on_delivery') return undefined
    let active = true
    paymentService.initializePayment(requestPayload)
      .then((response) => {
        if (!active) return
        setPaymentData(response.integrationAvailable ? response : null)
        setPaymentStatus(response.status)
        setIntegrationError('')
      })
      .catch(() => {
        if (!active) return
        setPaymentData(null)
        setIntegrationError('Payment details could not be loaded. Retry or choose another method.')
      })
      .finally(() => { if (active) setInitializing(false) })
    return () => { active = false }
  }, [checkoutItems.length, paymentMethod, requestPayload])

  useEffect(() => {
    const reference = paymentData?.reference
    if (!reference || !paymentData?.integrationAvailable) return undefined
    let active = true
    paymentService.getPaymentStatus(reference)
      .then((response) => { if (active) setPaymentStatus(response.status) })
      .catch(() => { if (active) setIntegrationError('Payment status is temporarily unavailable. We will not mark the payment as complete.') })
    const unsubscribe = paymentService.subscribeToPaymentStatus(reference, (response) => {
      if (active) setPaymentStatus(response.status)
    })
    return () => { active = false; unsubscribe() }
  }, [paymentData?.reference, paymentData?.integrationAvailable])

  function changeMethod(method) {
    setPaymentMethod(method)
    setUssdProvider('')
    setPaymentData(null)
    setPaymentStatus('Awaiting Payment')
    setIntegrationError('')
    setInitializing(method !== 'pay_on_delivery')
  }

  function changeUssdProvider(providerId) {
    setUssdProvider(providerId)
    setPaymentData(null)
    setPaymentStatus('Awaiting Payment')
    setInitializing(Boolean(providerId))
  }

  async function initializeAgain() {
    setInitializing(true)
    setIntegrationError('')
    try {
      const response = await paymentService.initializePayment(requestPayload)
      setPaymentData(response.integrationAvailable ? response : null)
      setPaymentStatus(response.status)
    } catch (error) {
      setIntegrationError('Payment details could not be loaded. Please try again.')
      throw error
    } finally {
      setInitializing(false)
    }
  }

  async function verifyPayment() {
    if (!paymentData?.reference || checkingStatus) return
    setCheckingStatus(true)
    try {
      const response = await paymentService.verifyPayment(paymentData.reference)
      setPaymentStatus(response.status)
      setIntegrationError('')
    } catch {
      setIntegrationError('Payment verification is temporarily unavailable. Payment status has not been changed.')
      throw new Error('Verification unavailable')
    } finally {
      setCheckingStatus(false)
    }
  }

  function backToCheckout() {
    navigate(context?.returnTo || (context?.fromCart ? '/cart' : `/medicines/${encodeURIComponent(context?.items?.[0]?.medicineId || '')}`))
  }

  function continueToConfirmation() {
    if (orderSubmissionStarted.current) return
    orderSubmissionStarted.current = true
    setSubmittingOrder(true)
    const items = checkoutItems.map(({ item, medicine, pharmacy }) => ({
      ...item,
      name: medicine.name,
      image: medicine.image,
      imageUrl: medicine.imageUrl,
      imageAlt: medicine.imageAlt,
      pharmacyName: pharmacy.name,
    }))
    const order = createDemoOrder(context.items, delivery, deliveryFee, items, paymentMethod, paymentStatus)
    if (context.fromCart) clearCartService()
    clearPendingOrder()
    navigate(`/order-confirmation/${encodeURIComponent(order.id)}`)
  }

  if (!context?.items?.length || !context?.delivery || !checkoutItems.length) return <>
    <PageHeading eyebrow="PAYMENT" title="Payment" description="Choose a selected medicine offer before continuing to payment." />
    <EmptyState title="Order details are missing"><Link className="button primary" to="/medicines">Browse medicines</Link></EmptyState>
  </>

  return <>
    <div className="back-row"><button type="button" className="payment-back-button" onClick={backToCheckout}>← Back to order selection</button><button type="button" className="payment-change-button" onClick={() => document.getElementById('payment-methods')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>Change Payment Method</button></div>
    <PageHeading eyebrow="PAYMENT" title="Payment" description="Review your selected pharmacy offer and saved delivery address, then choose how to pay." />
    {initializing && paymentMethod !== 'pay_on_delivery' && <div className="payment-initializing" role="status"><span className="payment-spinner" />Preparing secure payment details…</div>}
    {integrationError && <div className="payment-page-error" role="alert">{integrationError}</div>}
    <div className="payment-page-layout">
      <main className="payment-page-main">
        <CheckoutPayment paymentMethod={paymentMethod} onPaymentMethodChange={changeMethod} supportsPayOnDelivery={supportsPayOnDelivery} total={total} paymentData={paymentData} paymentStatus={paymentStatus} selectedProvider={ussdProvider} onProviderChange={changeUssdProvider} onVerifyPayment={paymentData?.reference ? verifyPayment : undefined} onRetryPayment={['Failed', 'Expired'].includes(paymentStatus) && paymentData?.integrationAvailable ? initializeAgain : undefined} onContinueToConfirmation={paymentStatus === 'Paid' || paymentMethod === 'pay_on_delivery' ? continueToConfirmation : undefined} isContinuing={submittingOrder} />
        {checkingStatus && <p className="payment-status-checking" role="status">Checking transaction status…</p>}
        {paymentStatus === 'Processing' && <p className="payment-status-message" role="status">Your payment is being verified. This page will update when the payment service confirms its status.</p>}
        {paymentStatus === 'Paid' && <p className="payment-status-message is-paid" role="status">The payment service has verified this payment. Continue to order confirmation when ready.</p>}
        {paymentMethod === 'pay_on_delivery' && <p className="payment-status-message">Pay on Delivery is supported by the selected pharmacy. Order submission still requires the connected order service.</p>}
        <div className="payment-delivery-review"><h2>Saved delivery address</h2><strong>{delivery.name}</strong><span>{delivery.phone} · {delivery.email}</span><span>{formatDeliveryAddress(delivery) || 'No saved delivery address'}</span>{delivery.instructions && <span>Instructions: {delivery.instructions}</span>}<Link className="payment-change-button" to="/profile" state={{ pendingOrder: context }}>Edit address in profile</Link></div>
      </main>
      <aside className="cart-summary payment-order-summary" id="checkout-order-summary"><h2>Order summary</h2>{checkoutItems.map(({ item, medicine, pharmacy }) => <div className="checkout-summary-product" key={`${item.pharmacyId}-${item.medicineId}`}><div className={`checkout-review-image medicine-art ${medicine.color}`}><ProductImage medicine={medicine} /></div><span><strong>{medicine.name}</strong><small>{item.pharmacyName || pharmacy.name} · Qty {item.quantity} · Unit price {formatNaira(item.price)}</small></span><b>{formatNaira(item.price * item.quantity)}</b></div>)}<div><span>Items</span><strong>{checkoutItems.reduce((sum, { item }) => sum + item.quantity, 0)}</strong></div><div><span>Subtotal</span><strong>{formatNaira(subtotal)}</strong></div><div><span>Delivery fee</span><strong>{deliveryFee ? formatNaira(deliveryFee) : 'Unavailable'}</strong></div><div className="cart-total-row"><span>Total amount payable</span><strong>{formatNaira(total)}</strong></div><p>Delivery fee is unavailable and is not included in this total.</p><p className="checkout-selected-payment">Selected method: {paymentMethodLabels[paymentMethod]}</p><p className="payment-summary-address"><strong>Deliver to:</strong> {formatDeliveryAddress(delivery) || 'No saved address'}</p><button type="button" className="payment-change-button" onClick={() => document.getElementById('payment-methods')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>Change Payment Method</button></aside>
    </div>
  </>
}

function OrderConfirmationPage() {
  const { id } = useParams()
  const order = getRecentOrders().find((item) => item.id === id)
  if (!order) return <><PageHeading eyebrow="ORDER CONFIRMATION" title="Order not found" description="This order request is not available in this browser." /><EmptyState title="Order unavailable"><Link to="/orders">View My Orders</Link></EmptyState></>
  const verifiedPaid = getPaymentStatus(order.paymentStatus) === 'Paid'
  const confirmationNotice = verifiedPaid
    ? 'Payment was verified by the payment service. The order request remains on this device and has not been sent to a pharmacy.'
    : 'Order submission and payment are awaiting backend integration. This request has not been sent to a pharmacy, and no payment has been initiated or processed.'
  return <><PageHeading eyebrow="ORDER CONFIRMATION" title="Order request saved" description="The request is saved on this device." /><section className="checkout-success order-confirmation"><span className="confirmation-icon"><PackageCheck size={24} /></span><div><span className="eyebrow">ORDER REFERENCE</span><h2>{order.id}</h2></div><p>{confirmationNotice}</p><div className="confirmation-delivery"><strong>Order status: {order.status || 'Pending'}</strong><div className="payment-status-detail"><span>Payment status</span><PaymentStatus value={order.paymentStatus} /></div><strong>Delivery details</strong><span>{order.delivery.name}</span><span>{order.delivery.phone}</span>{order.delivery.email && <span>{order.delivery.email}</span>}<span>{formatDeliveryAddress(order.delivery) || 'Address unavailable'}</span>{order.delivery.instructions && <span>Instructions: {order.delivery.instructions}</span>}<span>Payment method: {paymentMethodLabels[order.paymentMethod] || 'Not recorded'}</span>{Number.isFinite(Number(order.delivery.latitude)) && order.delivery.latitude !== '' && Number.isFinite(Number(order.delivery.longitude)) && order.delivery.longitude !== '' && <span>Map coordinates: {Number(order.delivery.latitude).toFixed(5)}, {Number(order.delivery.longitude).toFixed(5)}</span>}</div><div className="confirmation-items">{order.items.map((item) => { const medicine = orderMedicine(item); const pharmacy = pharmacies.find((entry) => entry.id === item.pharmacyId); return <div className="confirmation-item" key={`${item.pharmacyId}-${item.medicineId}`}><div className={`checkout-review-image medicine-art ${medicine.color}`}><ProductImage medicine={medicine} /></div><span>{item.name || medicine.name}<small>{item.pharmacyName || pharmacy?.name || 'Pharmacy information unavailable'} · {formatNaira(item.price)} each · Qty {item.quantity}</small></span><strong>{formatNaira(item.price * item.quantity)}</strong></div> })}</div><div className="confirmation-total"><span>Total (delivery fee unavailable)</span><strong>{formatNaira(order.total)}</strong></div><Link className="button primary" to={`/orders/${encodeURIComponent(order.id)}`}>View Order Details <ArrowRight size={16} /></Link><Link className="inline-link" to="/orders">View My Orders</Link><Link className="button secondary" to="/medicines">Continue shopping</Link></section></>
}
const orderStages = ['Order Placed', 'Confirmed', 'Processing', 'Shipped', 'Delivered']

function orderProgress(status) {
  const value = String(status || 'Pending').toLowerCase()
  if (value.includes('delivered')) return 4
  if (value.includes('shipped')) return 3
  if (value.includes('processing')) return 2
  if (value.includes('confirmed')) return 1
  return 0
}

function OrderTimeline({ status }) {
  const progress = orderProgress(status)
  return <ol className="order-timeline" aria-label={`Order status: ${status}`}>
    {orderStages.map((stage, index) => <li key={stage} className={`order-timeline-step ${index < progress ? 'complete' : index === progress ? 'current' : 'upcoming'}`} aria-current={index === progress ? 'step' : undefined}>
      <span className="order-timeline-dot">{index < progress ? '✓' : index + 1}</span><span>{stage}</span>
    </li>)}
  </ol>
}

function orderMedicine(item) {
  return medicines.find((medicine) => medicine.id === item.medicineId) || {
    id: item.medicineId, name: item.name || 'Medicine', image: (item.name || 'Rx').slice(0, 2),
    imageAlt: item.name || 'Medicine image unavailable', color: 'mint',
  }
}

function formatDeliveryAddress(delivery = {}) {
  return [delivery.address, delivery.area, delivery.city, delivery.state, delivery.country, delivery.postalCode].filter(Boolean).join(', ')
}

function orderFilterStatus(status) {
  const value = String(status || '').toLowerCase()
  if (value.includes('delivered')) return 'delivered'
  if (value.includes('processing') || value.includes('shipped')) return 'processing'
  return 'pending'
}

function OrderHistoryPage() {
  const [filter, setFilter] = useState('all')
  const orders = getRecentOrders()
  const visibleOrders = filter === 'all' ? orders : orders.filter((order) => orderFilterStatus(order.status) === filter)
  const filters = [{ id: 'all', label: 'All Orders' }, { id: 'pending', label: 'Pending' }, { id: 'processing', label: 'Processing' }, { id: 'delivered', label: 'Delivered' }]
  return <>
    <PageHeading eyebrow="YOUR ACCOUNT" title="My Orders" description="Track orders placed from this customer account." />
    <div className="orders-demo-note">Order requests are stored on this device. Live order submission and pharmacy status updates are awaiting backend integration.</div>
    <div className="order-filter-tabs" role="group" aria-label="Filter orders">{filters.map((item) => <button key={item.id} type="button" className={filter === item.id ? 'active' : ''} aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}<span>{item.id === 'all' ? orders.length : orders.filter((order) => orderFilterStatus(order.status) === item.id).length}</span></button>)}</div>
    {visibleOrders.length ? <div className="customer-orders-list">{visibleOrders.map((order) => <article className="customer-order-card" key={order.id}>
      <header className="customer-order-header"><div><span className="order-card-label">ORDER REFERENCE</span><strong>{order.id}</strong></div><div><span className="order-card-label">ORDER DATE</span><strong>{new Date(order.createdAt).toLocaleDateString()}</strong></div><StatusPill>{order.status || 'Pending'}</StatusPill></header>
      <div className="customer-order-meta"><span>Order status: {order.status || 'Pending'}</span><span className="payment-status-detail"><span>Payment status</span><PaymentStatus value={order.paymentStatus} /></span><span>Payment method: {paymentMethodLabels[order.paymentMethod] || 'Not recorded'}</span>{formatDeliveryAddress(order.delivery) && <span>Delivery to: {formatDeliveryAddress(order.delivery)}</span>}</div>
      <div className="customer-order-products">{order.items.map((item, index) => { const medicine = orderMedicine(item); const pharmacy = pharmacies.find((entry) => entry.id === item.pharmacyId); return <div className="customer-order-product" key={`${item.pharmacyId}-${item.medicineId}-${index}`}><div className={`customer-order-image medicine-art ${medicine.color}`}><ProductImage medicine={medicine} /></div><div><strong>{item.name || medicine.name}</strong><span>Quantity: {item.quantity}</span><small>{item.pharmacyName || pharmacy?.name || 'Pharmacy information unavailable'}</small><small>{formatNaira(item.price)} each</small></div><b>{formatNaira(item.price * item.quantity)}</b></div> })}</div>
      <footer className="customer-order-footer"><span>Total amount <strong>{formatNaira(order.total)}</strong></span><Link className="button secondary small-button" to={`/orders/${encodeURIComponent(order.id)}`}>View Order Details <ArrowRight size={14} /></Link></footer>
    </article>)}</div> : orders.length ? <EmptyState title="No orders in this filter">Choose another order status to see your orders.</EmptyState> : <EmptyState title="You have no orders yet">Orders you place will appear here. <Link to="/medicines">Browse medicines</Link></EmptyState>}
  </>
}

function OrderDetailsPage() {
  const { id } = useParams()
  const order = getRecentOrders().find((item) => item.id === id)
  if (!order) return <><PageHeading eyebrow="YOUR ORDERS" title="Order not found" description="This order is not available in this browser." /><EmptyState title="Order unavailable"><Link to="/orders">View My Orders</Link></EmptyState></>
  const status = order.status || 'Pending'
  return <>
    <div className="back-row"><Link to="/orders">← My Orders</Link></div>
    <PageHeading eyebrow="ORDER DETAILS" title={order.id} description={`Placed ${new Date(order.createdAt).toLocaleString()}.`} />
    <div className="orders-demo-note">This request is saved on this device and has not been sent to a pharmacy. Live order updates are awaiting backend integration.</div>
    <section className="order-detail-layout">
      <div className="order-detail-main">
        <section className="order-detail-panel"><div className="order-detail-heading"><h2>Order status</h2><StatusPill>{status}</StatusPill></div><OrderTimeline status={status} /></section>
        <section className="order-detail-panel"><h2>Ordered medicines</h2><div className="customer-order-products">{order.items.map((item, index) => { const medicine = orderMedicine(item); const pharmacy = pharmacies.find((entry) => entry.id === item.pharmacyId); return <div className="customer-order-product" key={`${item.pharmacyId}-${item.medicineId}-${index}`}><div className={`customer-order-image medicine-art ${medicine.color}`}><ProductImage medicine={medicine} /></div><div><strong>{item.name || medicine.name}</strong><span>Quantity: {item.quantity}</span><small>{item.pharmacyName || pharmacy?.name || 'Pharmacy information unavailable'}{pharmacy?.address ? ` · ${pharmacy.address}` : ''}</small><small>{formatNaira(item.price)} each</small></div><b>{formatNaira(item.price * item.quantity)}</b></div> })}</div></section>
      </div>
      <aside className="order-detail-sidebar">
        <section className="order-detail-panel"><h2>Delivery details</h2>{order.delivery ? <div className="order-delivery-fields"><strong>{order.delivery.name || 'Customer'}</strong>{order.delivery.phone && <a href={`tel:${order.delivery.phone}`}>{order.delivery.phone}</a>}{order.delivery.email && <a href={`mailto:${order.delivery.email}`}>{order.delivery.email}</a>}<span>{formatDeliveryAddress(order.delivery) || 'Address unavailable'}</span>{order.delivery.instructions && <span>Instructions: {order.delivery.instructions}</span>}</div> : <p>Delivery details are unavailable for this saved order.</p>}</section>
        <section className="order-detail-panel order-total-panel"><h2>Payment summary</h2><div><span>Payment method</span><strong>{paymentMethodLabels[order.paymentMethod] || 'Not recorded'}</strong></div><div className="payment-status-detail"><span>Payment status</span><PaymentStatus value={order.paymentStatus} /></div><div><span>Items subtotal</span><strong>{formatNaira(order.items.reduce((sum, item) => sum + item.price * item.quantity, 0))}</strong></div><div><span>Delivery fee</span><strong>{order.deliveryFee ? formatNaira(order.deliveryFee) : 'Unavailable'}</strong></div><div className="order-detail-total"><span>Total</span><strong>{formatNaira(order.total)}</strong></div><p>Payment status changes only after the payment service confirms verification.</p></section>
      </aside>
    </section>
    <Link className="button secondary order-history-return" to="/orders">Back to My Orders</Link>
  </>
}
function ProfilePage() {
  const [profile, setProfile] = useState(getCustomerProfile)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [locationPickerOpen, setLocationPickerOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  function updateProfile(field, value) {
    setSaved(false)
    setError('')
    setProfile((current) => ({
      ...current,
      [field]: value,
      ...(['streetAddress', 'state', 'city', 'neighborhood'].includes(field)
        ? { deliveryLatitude: '', deliveryLongitude: '' }
        : {}),
    }))
  }

  function submit(event) {
    event.preventDefault()
    if (!profile.firstName.trim() || !profile.lastName.trim()) {
      setError('Enter your first and last name.')
      return
    }
    if (!profile.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) {
      setError('Enter a valid email address.')
      return
    }
    if (!profile.phone.trim() || !isValidPhoneNumber(profile.phone, 'NG')) {
      setError('Enter a valid Nigerian phone number.')
      return
    }
    if (!profile.streetAddress.trim() || !NIGERIAN_STATES.includes(profile.state) || !profile.city.trim() || !profile.neighborhood.trim()) {
      setError('Complete your street address, Nigerian state, city, and area / LGA.')
      return
    }
    const hasCoordinates = profile.deliveryLatitude !== '' || profile.deliveryLongitude !== ''
    if (hasCoordinates && !isInNigeria({ latitude: profile.deliveryLatitude, longitude: profile.deliveryLongitude })) {
      setError('Choose a verified delivery point inside Nigeria or remove the map location.')
      return
    }
    const savedProfile = saveCustomerProfile(profile)
    setSaved(true)
    const pendingOrder = location.state?.pendingOrder || getPendingOrder()
    if (pendingOrder?.items?.length) {
      const resumedOrder = savePendingOrder({ ...pendingOrder, delivery: customerProfileToDelivery(savedProfile) })
      navigate('/payment', { replace: true, state: resumedOrder })
    }
  }

  const initials = `${profile.firstName.trim()[0] || ''}${profile.lastName.trim()[0] || ''}`.toUpperCase()
  return <>
    <PageHeading eyebrow="ACCOUNT SETTINGS" title="Your profile" description="Keep your contact details and Nigerian delivery address up to date." action={<button type="submit" form="customer-profile-form" className="button primary">Save changes</button>} />
    <div className="profile-layout">
      <aside className="profile-summary"><span className="profile-avatar">{initials || '?'}</span><h2>{`${profile.firstName} ${profile.lastName}`.trim() || 'Your account'}</h2><p>Customer profile</p><StatusPill>Browser saved</StatusPill></aside>
      <form id="customer-profile-form" className="settings-form" onSubmit={submit}>
        <SectionHeading title="Personal information" />
        <div className="form-grid">
          <label>First name<input name="firstName" autoComplete="given-name" value={profile.firstName} onChange={(event) => updateProfile('firstName', event.target.value)} required /></label>
          <label>Last name<input name="lastName" autoComplete="family-name" value={profile.lastName} onChange={(event) => updateProfile('lastName', event.target.value)} required /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" value={profile.email} onChange={(event) => updateProfile('email', event.target.value)} required /></label>
          <label>Phone number<input name="phone" type="tel" autoComplete="tel" value={profile.phone} onChange={(event) => updateProfile('phone', event.target.value)} required /></label>
          <label>Country<input name="country" value="Nigeria" readOnly /></label>
        </div>
        <div className="settings-separator" />
        <SectionHeading title="Saved delivery address" />
        <div className="form-grid">
          <label className="full-field">Street address<input name="streetAddress" autoComplete="street-address" value={profile.streetAddress || ''} onChange={(event) => updateProfile('streetAddress', event.target.value)} required /></label>
          <label>Nigerian state<select name="state" value={profile.state || ''} onChange={(event) => updateProfile('state', event.target.value)} required><option value="">Select a state</option>{NIGERIAN_STATES.map((state) => <option key={state} value={state}>{state}</option>)}</select></label>
          <label>City<input name="city" autoComplete="address-level2" value={profile.city || ''} onChange={(event) => updateProfile('city', event.target.value)} required /></label>
          <label className="full-field">Area / LGA<input name="neighborhood" value={profile.neighborhood || ''} onChange={(event) => updateProfile('neighborhood', event.target.value)} required /></label>
          <label className="full-field">Additional delivery instructions (optional)<textarea name="deliveryInstructions" rows="3" value={profile.deliveryInstructions || ''} onChange={(event) => updateProfile('deliveryInstructions', event.target.value)} /></label>
          <div className="full-field delivery-location-control">
            <button type="button" className="button secondary" onClick={() => setLocationPickerOpen(true)}>Choose Nigeria-only map location</button>
            {profile.deliveryLatitude !== '' && profile.deliveryLongitude !== '' && <span className="selected-delivery-coordinates">Nigeria location: {Number(profile.deliveryLatitude).toFixed(5)}, {Number(profile.deliveryLongitude).toFixed(5)}</span>}
            <small>Map location is optional. Any selected point must be verified inside Nigeria.</small>
          </div>
        </div>
        <div className="settings-separator" />
        <SectionHeading title="Preferences" />
        <label className="preference-row"><span><strong>Price alerts</strong><small>Let me know when a listed medicine price changes.</small></span><input type="checkbox" checked={profile.priceAlerts} onChange={(event) => updateProfile('priceAlerts', event.target.checked)} /></label>
        <label className="preference-row"><span><strong>Nearby pharmacy updates</strong><small>Receive updates from pharmacies near you.</small></span><input type="checkbox" checked={profile.pharmacyUpdates} onChange={(event) => updateProfile('pharmacyUpdates', event.target.checked)} /></label>
        <p className="profile-storage-note">Profile changes are saved in this browser only. Account profile synchronization requires the authentication backend.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        {saved && <p className="form-success" role="status">Your changes have been saved in this browser.</p>}
        <button type="submit" className="button primary mobile-save">Save changes</button>
      </form>
    </div>
    {locationPickerOpen && <DeliveryLocationPicker
      initialLocation={profile.deliveryLatitude !== '' && profile.deliveryLongitude !== '' ? { latitude: Number(profile.deliveryLatitude), longitude: Number(profile.deliveryLongitude) } : null}
      initialAddress={profile.streetAddress}
      onSelect={(selected) => {
        setProfile((current) => ({
          ...current,
          streetAddress: selected.address || current.streetAddress,
          deliveryLatitude: selected.latitude,
          deliveryLongitude: selected.longitude,
        }))
        setSaved(false)
        setError('')
      }}
      onClose={() => setLocationPickerOpen(false)}
    />}
  </>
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
  if (page === 'cart') return <CartPage />
  if (page === 'payment') return <PaymentPage />
  if (page === 'order-confirmation') return <OrderConfirmationPage />
  if (page === 'orders') return <OrderHistoryPage />
  if (page === 'order-detail') return <OrderDetailsPage />
  return <EmptyState title="Page not found">Try another page from the navigation.</EmptyState>
}
