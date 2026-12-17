import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BadgeCheck, Clock3, Droplets, Heart, HeartPulse, MapPin, Minus, Navigation, PackageCheck, PackagePlus, Pill, Plus, Search, ShieldCheck, ShoppingBag, ShoppingCart, SlidersHorizontal, Star, Stethoscope, Trash2, TrendingDown } from 'lucide-react'
import { medicines, pharmacies as demoPharmacies, priceOffers } from '../../data/mockData.js'
import { addToCart as addToCartService, clearCart as clearCartService, createDemoOrder, getCart, getCustomerProfile, getFavoriteIds, getListingStatus, getPublicPharmacyOverrides, getRecentOrders, getRecentlyViewedIds, recordRecentlyViewed, removeFromCart as removeFromCartService, saveCustomerProfile, toggleFavorite as toggleFavoriteService, updateCartQuantity as updateCartQuantityService } from '../../services/mockApi.js'

const publicPharmacyOverrides = getPublicPharmacyOverrides()
const pharmacies = demoPharmacies.map((pharmacy) => pharmacy.id === 'p1' ? { ...pharmacy, ...publicPharmacyOverrides } : pharmacy)
import { CheckItem, EmptyState, MedicineTile, PageHeading, PharmacyMark, ProductImage, QuickViewModal, SectionHeading, StatusPill, VerifiedMark } from '../../components/UI.jsx'
import { formatNaira } from '../../utils/formatCurrency.js'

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
  function addToCart(medicine, quantity = 1, pharmacyId = medicine.pharmacyId, price = medicine.price) {
    setCart(addToCartService({ medicineId: medicine.id, pharmacyId, price, quantity }))
    setNotice(`${medicine.name} added to cart.`)
  }
  function updateQuantity(medicineId, pharmacyId, quantity) {
    setCart(updateCartQuantityService(medicineId, pharmacyId, quantity))
  }
  function removeItem(medicineId, pharmacyId) {
    setCart(removeFromCartService(medicineId, pharmacyId))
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
  const [quickView, setQuickView] = useState(null)
  const { favoriteIds, toggleFavorite } = useFavorites()
  const { cart, notice, setNotice, addToCart } = useCart()
  const [profile] = useState(getCustomerProfile)
  const [recentOrders] = useState(getRecentOrders)
  const [recentlyViewedIds] = useState(getRecentlyViewedIds)
  const visiblePharmacies = pharmacies.filter((pharmacy) => getListingStatus(pharmacy.id) === 'Visible')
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
        <div className="hero-copy"><span className="eyebrow"><span className="eyebrow-dot" /> YOUR NEIGHBORHOOD, IN GOOD HEALTH</span><h1>Find your medicine.<br /><em>Feel more at ease.</em></h1><p>Search local availability, compare prices, and get to know the pharmacies near you.</p><form className="hero-search" onSubmit={search}><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Medicine name, brand, or strength" aria-label="Search medicines" /><button type="submit">Find medicine <ArrowRight size={15} /></button></form><div className="hero-reassurance"><ShieldCheck size={15} /><span>Information from verified local pharmacies</span><i /> Updated today</div></div>
        <div className="hero-image" role="img" aria-label="Pharmacist helping a customer"><div className="hero-photo-caption"><span><span className="live-dot" /> LOCAL PHARMACY</span><strong>Good care, right around the corner.</strong></div><div className="hero-image-note"><span className="hero-note-icon"><MapPin size={17} /></span><span><b>3 verified</b><small>pharmacies nearby</small></span><ArrowUpRight size={16} /></div></div>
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
          <SectionHeading title="Recent demo orders" action={<Link className="inline-link" to="/medicines">Continue shopping <ArrowRight size={15} /></Link>} />
          {recentOrders.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>ORDER</th><th>ITEMS</th><th>DATE</th><th>TOTAL</th><th>TYPE</th></tr></thead><tbody>{recentOrders.slice(0, 5).map((order) => {
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
            const itemNames = order.items.map((item) => medicines.find((medicine) => medicine.id === item.medicineId)?.name).filter(Boolean)
            return <tr key={order.id}><td><strong>{order.id}</strong></td><td><strong>{itemCount} items</strong><span className="table-subline">{itemNames.join(', ')}</span></td><td>{new Date(order.createdAt).toLocaleDateString()}</td><td>{formatNaira(order.total)}</td><td><StatusPill>{order.status}</StatusPill></td></tr>
          })}</tbody></table></div> : <p className="customer-dashboard-empty">Demo checkout history will appear here. No real orders are created.</p>}
          <p className="data-footnote">Order history is stored locally for this frontend demonstration only.</p>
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
          <div className="customer-profile-preview"><span className="profile-avatar">{profileInitials || '?'}</span><div><strong>{profile.firstName} {profile.lastName}</strong><span>{profile.email}</span><small>{profile.neighborhood}</small></div></div>
        </section>
      </section>
      <section className="home-lower-grid">
        <div className="dashboard-section nearby-section"><SectionHeading title="Your nearby pharmacies" action={<Link className="inline-link" to="/pharmacies">View all <ArrowRight size={15} /></Link>} />{visiblePharmacies.slice(0, 2).map((pharmacy) => <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} />)}</div>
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
      {sorted.length ? <div className="medicine-grid">{sorted.map((medicine) => <MedicineTile key={medicine.id} medicine={medicine} favourite={favoriteIds.includes(medicine.id)} onFavourite={() => toggleFavorite(medicine.id)} onQuickView={() => setQuickView(medicine)} onAddToCart={() => addToCart(medicine)} onClick={() => navigate(`/medicines/${medicine.id}`)} />)}</div> : <EmptyState title="No medicines found">Try a different name, brand, category, or favourite. <button type="button" className="button secondary small-button" onClick={clearFilters}>Clear filters</button></EmptyState>}
      <p className="data-footnote">Availability and pricing are sample information for demonstration.</p>
      <QuickViewModal medicine={quickView} favourite={quickView ? favoriteIds.includes(quickView.id) : false} onFavourite={() => quickView && toggleFavorite(quickView.id)} onAddToCart={() => quickView && addToCart(quickView)} onClose={() => setQuickView(null)} />
    </>
  )
}

function MedicineDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { favoriteIds, toggleFavorite } = useFavorites()
  const { notice, setNotice, addToCart } = useCart()
  const medicine = medicines.find((item) => item.id === id)
  useEffect(() => {
    if (medicine) recordRecentlyViewed(medicine.id)
  }, [medicine])
  if (!medicine) return <><PageHeading eyebrow="MEDICINE DIRECTORY" title="Medicine not found" description="This medicine is not available in the demo catalog." /><EmptyState title="Unknown medicine">The medicine link may be outdated or incomplete. <Link to="/medicines">Browse the medicine directory</Link></EmptyState></>
  const offers = priceOffers.filter((offer) => offer.medicineId === medicine.id && getListingStatus(offer.pharmacyId) === 'Visible').sort((a, b) => a.price - b.price)
  return (
    <>
      <div className="back-row"><Link to="/medicines">← Back to medicines</Link><span>Medicine details</span></div>
      {notice && <div className="notice-bar"><ShoppingCart size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
      <section className="detail-top"><div className={`detail-art medicine-art ${medicine.color}`}><ProductImage medicine={medicine} /><i /></div><div className="detail-copy"><div className="eyebrow">{medicine.category.toUpperCase()}</div><h1>{medicine.name}</h1><div className="detail-subtitle">{medicine.brand} <i /> {medicine.strength} <i /> {medicine.form} <i /> {medicine.packSize}</div><div className="detail-price"><small>Sample price</small><strong>{formatNaira(medicine.price)}</strong></div><p>{medicine.description}</p><div className="detail-meta"><span><PackageCheck size={16} /> {offers.length} local listings</span><span><ShieldCheck size={16} /> Pharmacy information</span></div><div className="detail-actions"><button className="button primary" onClick={() => navigate(`/price-comparison?medicine=${medicine.id}`)}>Compare local prices <ArrowRight size={16} /></button><button type="button" className="button primary" onClick={() => addToCart(medicine)}><ShoppingCart size={16} /> Add to Cart</button><button type="button" className="button secondary" aria-pressed={favoriteIds.includes(medicine.id)} onClick={() => toggleFavorite(medicine.id)}><Heart size={16} fill={favoriteIds.includes(medicine.id) ? 'currentColor' : 'none'} /> {favoriteIds.includes(medicine.id) ? 'Saved' : 'Add to favourites'}</button></div></div><aside className="safety-note"><ShieldCheck size={18} /><strong>Important</strong><p>Always follow the product label and advice from your healthcare professional.</p></aside></section>
      <section className="dashboard-section"><SectionHeading title="Available nearby" action={<Link to={`/price-comparison?medicine=${medicine.id}`} className="inline-link">Full price comparison <ArrowRight size={14} /></Link>} /><div className="offer-list">{offers.slice(0, 3).map((offer) => { const pharmacy = pharmacies.find((item) => item.id === offer.pharmacyId); return <div key={pharmacy.id} className="offer-row"><PharmacyMark pharmacy={pharmacy} size="small" /><div><Link to={`/pharmacies/${pharmacy.id}`}><strong>{pharmacy.name}</strong></Link><small>{pharmacy.address} · {pharmacy.distance} · {offer.stock}</small></div><strong>{formatNaira(offer.price)}</strong><Link to={`/pharmacies/${pharmacy.id}`} className="button secondary small-button">Pharmacy details</Link></div> })}</div></section>
    </>
  )
}

function PriceComparison() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { notice, setNotice, addToCart } = useCart()
  const requestedId = searchParams.get('medicine')
  const requestedMedicine = medicines.find((medicine) => medicine.id === requestedId)
  const selectedId = requestedMedicine?.id || (requestedId ? '' : 'm1')
  const selected = medicines.find((medicine) => medicine.id === selectedId)
  const offers = selected ? priceOffers.filter((offer) => offer.medicineId === selectedId && getListingStatus(offer.pharmacyId) === 'Visible').sort((a, b) => a.price - b.price) : []
  function select(event) {
    setSearchParams({ medicine: event.target.value })
  }
  const saving = offers.length > 1 ? offers.at(-1).price - offers[0].price : 0
  return (
    <>
      <PageHeading eyebrow="SMARTER LOCAL CHOICES" title="Compare prices" description="Compare pharmacy-listed prices for the same medicine nearby." />
      {notice && <div className="notice-bar"><ShoppingCart size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
      <div className="comparison-select"><label htmlFor="compare-medicine">MEDICINE</label><select id="compare-medicine" value={selectedId} onChange={select}>{medicines.map((medicine) => <option key={medicine.id} value={medicine.id}>{medicine.name} · {medicine.strength}</option>)}</select><span><Navigation size={15} /> Within 3 miles <span className="chevron">⌄</span></span></div>
      {!selected && <EmptyState title="Medicine not found">Choose a medicine from the list or <Link to="/medicines">browse the directory</Link>.</EmptyState>}
      {selected && <><div className="comparison-summary"><div className={`summary-medicine ${selected.color}`}><ProductImage medicine={selected} /></div><div><span className="eyebrow">BEST LOCAL PRICE</span><h2>{selected.name} <small>{selected.strength} · {selected.packSize}</small></h2><p>{offers.length} pharmacy listings near Brooklyn, NY</p></div><div className="summary-price"><span>FROM</span><strong>{offers[0] ? formatNaira(offers[0].price) : '—'}</strong></div><div className="savings"><TrendingDown size={16} /><span>Save up to<br /><b>{formatNaira(saving)}</b></span></div></div>
      <div className="dashboard-section comparison-results"><SectionHeading title="Local pharmacy prices" /><div className="comparison-table-wrap"><table className="data-table"><thead><tr><th>PHARMACY</th><th>AVAILABILITY</th><th>LOCATION</th><th>PRICE</th><th /></tr></thead><tbody>{offers.map((offer, index) => { const pharmacy = pharmacies.find((item) => item.id === offer.pharmacyId); return <tr key={pharmacy.id}><td><div className="table-pharmacy"><PharmacyMark pharmacy={pharmacy} size="small" /><span><Link to={`/pharmacies/${pharmacy.id}`}>{pharmacy.name}</Link>{index === 0 && <small className="best-price"><TrendingDown size={12} /> Best price</small>}</span></div></td><td><StatusPill>{offer.stock}</StatusPill></td><td>{pharmacy.address}<small className="table-subline">{pharmacy.distance}</small></td><td className="price-cell">{formatNaira(offer.price)}</td><td><button type="button" className="button small-button primary" onClick={() => addToCart(selected, 1, offer.pharmacyId, offer.price)}><ShoppingCart size={14} /> Add</button><Link className="table-action" to={`/pharmacies/${pharmacy.id}`}>View <ArrowUpRight size={14} /></Link></td></tr> })}</tbody></table>{selected && offers.length === 0 && <EmptyState title="No demo listings available">No pharmacy in the demo directory currently lists this medicine.</EmptyState>}</div></div></>}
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
  const [quickView, setQuickView] = useState(null)
  const { favoriteIds, toggleFavorite } = useFavorites()
  const { notice, setNotice, addToCart } = useCart()
  const pharmacy = pharmacies.find((item) => item.id === id)
  if (!pharmacy) return <><PageHeading eyebrow="PHARMACY DIRECTORY" title="Pharmacy not found" description="This pharmacy is not available in the demo directory." /><EmptyState title="Unknown pharmacy">The pharmacy link may be outdated or incomplete. <Link to="/pharmacies">Browse nearby pharmacies</Link></EmptyState></>
  if (verification) return <><div className="back-row"><Link to={`/pharmacies/${pharmacy.id}`}>← Back to pharmacy</Link></div><PageHeading eyebrow="TRUST & TRANSPARENCY" title="Verification details" description="How PharmCare confirms pharmacy information." /><section className="verification-panel"><div className="verification-seal"><ShieldCheck size={27} /></div><div><StatusPill>Verified pharmacy</StatusPill><h2>{pharmacy.name}</h2><p>This pharmacy has completed PharmCare's sample verification review. Verification status is for demonstration only.</p></div></section><div className="verification-checks"><CheckItem>Business registration reviewed</CheckItem><CheckItem>Pharmacy license details reviewed</CheckItem><CheckItem>Address and contact information confirmed</CheckItem><CheckItem done={false}>Last reviewed: November 2026</CheckItem></div><div className="disclaimer"><ShieldCheck size={15} /><span>For the latest professional and licensing information, contact your local regulatory authority.</span></div></>
  return <><div className="back-row"><Link to="/pharmacies">← All pharmacies</Link></div>{notice && <div className="notice-bar"><ShoppingCart size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}<section className="pharmacy-profile-hero"><div className={`pharmacy-profile-mark ${pharmacy.color}`}>{pharmacy.initials}</div><div><div className="pharmacy-name-row"><h1>{pharmacy.name}</h1><VerifiedMark /></div><p><MapPin size={15} /> {pharmacy.address}</p><div className="pharmacy-card-meta"><span><Star size={13} fill="currentColor" /> {pharmacy.rating} <small>({pharmacy.reviews} reviews)</small></span><i /><span>{pharmacy.distance}</span><i /><span className="open-now"><span />{pharmacy.hours}</span></div></div><Link className="button secondary" to={`/pharmacies/${pharmacy.id}/verification`}><BadgeCheck size={16} /> Verification details</Link></section><div className="pharmacy-detail-grid"><section className="dashboard-section"><SectionHeading title="About this pharmacy" /><div className="info-panel"><p>Serving the neighborhood with friendly, knowledgeable care. Contact the pharmacy directly to confirm stock and opening hours before your visit.</p><div className="contact-row"><span><Clock3 size={16} /> Today's hours</span><b>{pharmacy.hours}</b></div><div className="contact-row"><span><MapPin size={16} /> Address</span><b>{pharmacy.address}</b></div><div className="contact-row"><span>Phone</span><a href={`tel:${pharmacy.phone}`}>{pharmacy.phone}</a></div></div></section><aside className="map-panel"><div className="map-grid"><div className="map-road road-one" /><div className="map-road road-two" /><div className="map-road road-three" /><div className="map-pin"><MapPin size={21} fill="currentColor" /></div><span className="map-neighborhood">{pharmacy.distance} away</span></div><a className="map-caption" href={`https://maps.google.com/?q=${encodeURIComponent(pharmacy.address)}`} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={14} /></a></aside></div><section className="dashboard-section"><SectionHeading title="Medicines listed here" /><div className="medicine-grid compact">{medicines.slice(0, 3).map((medicine) => <MedicineTile key={medicine.id} medicine={medicine} favourite={favoriteIds.includes(medicine.id)} onFavourite={() => toggleFavorite(medicine.id)} onQuickView={() => setQuickView(medicine)} onAddToCart={() => addToCart(medicine)} onClick={() => navigate(`/medicines/${medicine.id}`)} />)}</div></section><QuickViewModal medicine={quickView} favourite={quickView ? favoriteIds.includes(quickView.id) : false} onFavourite={() => quickView && toggleFavorite(quickView.id)} onAddToCart={() => quickView && addToCart(quickView)} onClose={() => setQuickView(null)} /></>
}

function CartPage() {
  const { cart, updateQuantity, removeItem } = useCart()
  const cartItems = cart.map((item) => ({ item, medicine: medicines.find((entry) => entry.id === item.medicineId), pharmacy: pharmacies.find((entry) => entry.id === item.pharmacyId) })).filter(({ medicine, pharmacy }) => medicine && pharmacy)
  const subtotal = cartItems.reduce((sum, { item }) => sum + item.price * item.quantity, 0)
  const total = subtotal
  if (!cartItems.length) return <><PageHeading eyebrow="YOUR CART" title="Your cart is empty" description="Browse the marketplace and add products from any pharmacy." /><EmptyState title="No products in cart"><Link to="/medicines">Browse products</Link></EmptyState></>
  return <><PageHeading eyebrow="YOUR CART" title="Shopping cart" description="Review quantities and pharmacy prices before checkout." /><div className="cart-layout"><div className="cart-items">{cartItems.map(({ item, medicine, pharmacy }) => <article className="cart-item" key={`${item.medicineId}-${item.pharmacyId}`}><div className={`cart-item-image medicine-art ${medicine.color}`}><ProductImage medicine={medicine} /></div><div className="cart-item-copy"><strong>{medicine.name}</strong><span>{medicine.brand} · {medicine.strength} · {medicine.packSize}</span><small>{pharmacy.name} · {pharmacy.address}</small><b>{formatNaira(item.price)}</b></div><div className="cart-item-actions"><div className="quantity-stepper"><button aria-label={`Decrease ${medicine.name} quantity`} onClick={() => updateQuantity(item.medicineId, item.pharmacyId, item.quantity - 1)}><Minus size={14} /></button><strong>{item.quantity}</strong><button aria-label={`Increase ${medicine.name} quantity`} onClick={() => updateQuantity(item.medicineId, item.pharmacyId, item.quantity + 1)}><Plus size={14} /></button></div><button type="button" className="button small-button secondary" onClick={() => removeItem(item.medicineId, item.pharmacyId)}><Trash2 size={14} /> Remove</button></div></article>)}</div><aside className="cart-summary"><h2>Cart summary</h2><div><span>Items</span><strong>{cartItems.reduce((sum, { item }) => sum + item.quantity, 0)}</strong></div><div><span>Subtotal</span><strong>{formatNaira(subtotal)}</strong></div><div><span>Total</span><strong>{formatNaira(total)}</strong></div><p>No delivery or service fees are added to these sample prices. Confirm availability with the pharmacy.</p><Link className="button primary" to="/checkout">Proceed to checkout <ArrowRight size={16} /></Link></aside></div></>
}

function CheckoutPage() {
  const { cart, clear } = useCart()
  const [submitted, setSubmitted] = useState(false)
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  function submit(event) {
    event.preventDefault()
    createDemoOrder(cart)
    clear()
    setSubmitted(true)
  }
  if (submitted) return <><PageHeading eyebrow="CHECKOUT" title="Demo order submitted" description="This interface demonstrates checkout without connecting to a real payment or backend service." /><div className="checkout-success"><ShieldCheck size={24} /><h2>Thank you</h2><p>Your demonstration order has been completed. No payment was taken.</p><Link className="button primary" to="/medicines">Continue shopping <ArrowRight size={16} /></Link></div></>
  if (!cart.length) return <><PageHeading eyebrow="CHECKOUT" title="Your cart is empty" description="Add products before using the demo checkout." /><EmptyState title="No checkout items"><Link to="/medicines">Browse products</Link></EmptyState></>
  return <><PageHeading eyebrow="DEMO CHECKOUT" title="Checkout" description="Enter delivery details for this frontend demonstration. No payment is processed." /><form className="checkout-layout" onSubmit={submit}><div className="settings-form"><SectionHeading title="Delivery details" /><div className="form-grid"><label>Full name<input required name="name" autoComplete="name" /></label><label>Phone number<input required name="phone" type="tel" autoComplete="tel" /></label><label className="full-field">Delivery address<input required name="address" autoComplete="street-address" /></label><label>City<input required name="city" autoComplete="address-level2" /></label><label>Payment method<select name="payment" required><option value="">Choose payment method</option><option>Pay on delivery</option><option>Demo card payment</option></select></label></div><button className="button primary" type="submit">Submit demo order <ArrowRight size={16} /></button></div><aside className="cart-summary"><h2>Order summary</h2><div><span>Items</span><strong>{cart.reduce((sum, item) => sum + item.quantity, 0)}</strong></div><div><span>Total</span><strong>{formatNaira(total)}</strong></div><p>Sample demonstration prices. No real payment or backend order is created.</p></aside></form></>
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
  if (page === 'cart') return <CartPage />
  if (page === 'checkout') return <CheckoutPage />
  return <EmptyState title="Page not found">Try another page from the navigation.</EmptyState>
}