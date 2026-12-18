import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDownUp, BadgeCheck, Check, ChevronDown, Clock3, MapPin, PackageCheck, Search, ShoppingCart, SlidersHorizontal, Store, X } from 'lucide-react';
import { medicines as catalogMedicines, pharmacies as catalogPharmacies, priceOffers as catalogOffers } from '../../data/mockData.js';
import { getMedicineOffers, isComparisonApiConfigured, searchMedicines } from '../../services/medicineComparisonApi.js';
import { addToCart, getCart } from '../../services/mockApi.js';
import useOrderConfirmation from '../../hooks/useOrderConfirmation.js';
import { isNigerianPharmacyAddress } from '../../utils/geo.js';
import './ComparePrices.css';

const demoMedicines = catalogMedicines.map((item) => ({
  id: item.id,
  name: item.name,
  brand: item.brand,
  genericName: item.name,
  strength: item.strength,
  dosageForm: item.form,
  packSize: item.packSize,
  imageUrl: item.imageUrl,
}));

const demoOffers = catalogOffers.map((offer, index) => {
  const pharmacy = catalogPharmacies.find((item) => item.id === offer.pharmacyId);
  return {
    id: `sample-offer-${index}`,
    medicineId: offer.medicineId,
    pharmacy: pharmacy ? {
      id: pharmacy.id,
      name: pharmacy.name,
      address: null,
      location: null,
      latitude: null,
      longitude: null,
      verified: false,
      source: 'demo',
    } : {},
    price: offer.price,
    currency: 'NGN',
    inStock: offer.stock === 'In stock',
    demo: true,
    updatedAt: 'Illustrative only',
  };
});

const formatPrice = (amount) => new Intl.NumberFormat('en-NG', {
  style: 'currency', currency: 'NGN', maximumFractionDigits: 2,
}).format(amount);

const isAvailable = (offer) => offer.inStock === true || offer.stockStatus === 'in_stock';

function MedicineImage({ src, alt }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <div className="cp-medicine-placeholder" aria-label="Product image unavailable"><PackageCheck size={24} /></div>;
  return <img className="cp-medicine-image" src={src} alt={alt} onError={() => setFailed(true)} />;
}

function matchesExactMedicine(offer, selected) {
  const item = offer.medicine ?? offer.product
  if (!item) return true
  const same = (first, second) => !first || !second || String(first).trim().toLowerCase() === String(second).trim().toLowerCase()
  return same(item.strength, selected.strength)
    && same(item.dosageForm ?? item.form, selected.dosageForm ?? selected.form)
    && same(item.packSize, selected.packSize)
    && same(item.brand, selected.brand)
}

function ComparePrices() {
  const { requestOrder, confirmationModal } = useOrderConfirmation();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('medicine') ?? '');
  const [matches, setMatches] = useState([]);
  const [medicine, setMedicine] = useState(null);
  const [offers, setOffers] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingOffers, setLoadingOffers] = useState(false);
  const [error, setError] = useState('');
  const [availability, setAvailability] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [location, setLocation] = useState(() => searchParams.get('location') ?? 'all');
  const [sortLowFirst, setSortLowFirst] = useState(true);
  const [expandedOffer, setExpandedOffer] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const [cartCount, setCartCount] = useState(() => getCart().reduce((sum, item) => sum + item.quantity, 0));
  const demoMode = !isComparisonApiConfigured;

  useEffect(() => {
    const updateCartCount = () => setCartCount(getCart().reduce((sum, item) => sum + item.quantity, 0));
    window.addEventListener('pharmcare:cart-change', updateCartCount);
    return () => window.removeEventListener('pharmcare:cart-change', updateCartCount);
  }, []);

  function addOffer(offer) {
    if (!offer.pharmacy?.id || !medicine || !Number.isFinite(Number(offer.price))) return;
    addToCart({ medicineId: medicine.id, pharmacyId: offer.pharmacy.id, price: Number(offer.price) });
  }

  useEffect(() => {
    const search = query.trim();
    if (!search) return undefined;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoadingSearch(true);
      setError('');
      try {
        const results = demoMode
          ? demoMedicines.filter((item) => `${item.name} ${item.brand} ${item.genericName}`.toLowerCase().includes(search.toLowerCase()))
          : await searchMedicines(search, { signal: controller.signal });
        setMatches(results);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError('Medicine search is unavailable. Please try again.');
      } finally {
        if (!controller.signal.aborted) setLoadingSearch(false);
      }
    }, 220);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query, demoMode]);

  useEffect(() => {
    if (!medicine) return undefined;
    const controller = new AbortController();
    const load = async () => {
      try {
        const result = demoMode
          ? demoOffers.filter((offer) => offer.medicineId === medicine.id)
          : await getMedicineOffers(medicine.id, { signal: controller.signal });
        setOffers(result.filter((offer) => matchesExactMedicine(offer, medicine)
          && (demoMode || isNigerianPharmacyAddress(offer.pharmacy))));
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError('Pharmacy prices could not be loaded. Please refresh.');
      } finally {
        if (!controller.signal.aborted) setLoadingOffers(false);
      }
    };
    load();
    return () => controller.abort();
  }, [medicine, demoMode, refreshCount]);

  const locations = useMemo(() => [...new Set([
    ...offers.map((offer) => offer.pharmacy?.location).filter(Boolean),
    ...(location !== 'all' ? [location] : []),
  ])], [offers, location]);
  const visibleOffers = useMemo(() => offers
    .filter((offer) => availability === 'all' || (availability === 'available' ? isAvailable(offer) : !isAvailable(offer)))
    .filter((offer) => location === 'all' || offer.pharmacy?.location === location)
    .filter((offer) => priceRange === 'all'
      || (priceRange === 'under-1000' && offer.price < 1000)
      || (priceRange === '1000-5000' && offer.price >= 1000 && offer.price <= 5000)
      || (priceRange === '5000-plus' && offer.price > 5000))
    .sort((a, b) => (sortLowFirst ? a.price - b.price : b.price - a.price)), [offers, availability, location, priceRange, sortLowFirst]);
  const lowestVerifiedOffer = visibleOffers
    .filter((offer) => offer.verified === true && offer.pharmacy?.verified === true && isAvailable(offer))
    .reduce((lowest, offer) => !lowest || offer.price < lowest.price ? offer : lowest, null);

  const selectMedicine = (item) => {
    setMedicine(item);
    setOffers([]);
    setLoadingOffers(true);
    setError('');
    setQuery(item.name);
    setMatches([]);
    setAvailability('all');
    setLocation('all');
    setExpandedOffer(null);
  };

  return (
    <main className="compare-page">
      <header className="cp-header">
        <Link className="cp-brand" to="/" aria-label="PharmCare home"><span className="cp-brand-icon">✚</span><span>PharmCare<small>Medicine price comparison</small></span></Link><Link to="/cart" className="cp-cart-link"><ShoppingCart size={16} /> Cart ({cartCount})</Link>
        <span className="cp-header-note"><Store size={16} /> Pharmacy comparison · NGN</span>
      </header>

      <section className="cp-main">
        <div className="cp-title-row">
          <div><p className="cp-eyebrow">SMARTER MEDICINE SHOPPING</p><h1>Compare medicine prices</h1><p className="cp-intro">Search for an exact product and compare offers from pharmacies.</p></div>
        </div>

        <div className="cp-search-wrap">
          <Search size={19} aria-hidden="true" />
          <input aria-label="Search medicines by name or brand" placeholder="Search by medicine name or brand" value={query} onChange={(event) => { const nextQuery = event.target.value; setQuery(nextQuery); setMatches([]); setLoadingSearch(Boolean(nextQuery.trim())); setError(''); if (medicine) { setMedicine(null); setOffers([]); setLoadingOffers(false); } }} onKeyDown={(event) => { if (event.key === 'Escape') { setQuery(''); setMatches([]); setLoadingSearch(false); } }} />
          {query && <button className="cp-clear" aria-label="Clear search" onClick={() => { setQuery(''); setMatches([]); setLoadingSearch(false); setMedicine(null); setOffers([]); setLoadingOffers(false); }}><X size={16} /></button>}
          {query.trim() && !medicine && <div className="cp-suggestions" role="listbox" aria-label="Matching medicines">
            {loadingSearch && <div className="cp-suggestion-message">Searching medicines…</div>}
            {!loadingSearch && matches.map((item) => <button key={item.id} className="cp-suggestion" role="option" aria-selected="false" onClick={() => selectMedicine(item)}><MedicineImage src={item.imageUrl} alt={item.name} /><span><strong>{item.name} <small>{item.brand && item.brand !== item.name ? `· ${item.brand}` : ''}</small></strong><small>{item.genericName} · {item.strength} · {item.dosageForm} · {item.packSize}</small></span><ChevronDown size={16} /></button>)}
            {!loadingSearch && matches.length === 0 && <div className="cp-suggestion-message">No matching medicines found.</div>}
          </div>}
        </div>
        {error && <div className="cp-error" role="alert">{error}</div>}

        {demoMode && <div className="cp-demo-banner"><span className="cp-demo-dot" /> Demonstration data: sample product and prices only. No real pharmacy, stock or pricing information is shown.</div>}

        {!medicine && <section className="cp-empty-intro"><div className="cp-empty-icon"><Search size={23} /></div><h2>Find a medicine to compare</h2><p>Type a medicine name or brand. Choose a result to compare the same strength and pack size across offers.</p>{demoMode && <button className="cp-demo-search" onClick={() => setQuery('Panadol')}>Try the labelled demo</button>}<Link className="cp-demo-search" to="/medicines">Browse the full medicine catalog</Link></section>}

        {medicine && <>
          <section className="cp-product-card">
            <MedicineImage src={medicine.imageUrl} alt={`${medicine.name} product packaging`} />
            <div className="cp-product-info"><span className="cp-product-label">SELECTED PRODUCT</span><h2>{medicine.name}</h2><p>{medicine.genericName} · {medicine.strength} · {medicine.dosageForm}</p><span className="cp-pack-chip">{medicine.packSize}</span></div>
            <button className="cp-change-product" onClick={() => { setMedicine(null); setQuery(''); setOffers([]); }}>Change medicine</button>
          </section>

          <div className="cp-results-heading"><div><h2>Pharmacy offers</h2><p>{demoMode ? 'Illustrative comparison' : `${offers.length} matching offers`}</p></div><button className="cp-refresh" onClick={() => { setLoadingOffers(true); setRefreshCount((count) => count + 1); }} disabled={loadingOffers}><Clock3 size={15} /> {loadingOffers ? 'Refreshing…' : 'Refresh prices'}</button></div>

          <section className="cp-filters" aria-label="Filter and sort offers">
            <label><SlidersHorizontal size={15} /><span>Filters</span><select aria-label="Filter by availability" value={availability} onChange={(event) => setAvailability(event.target.value)}><option value="all">All availability</option><option value="available">In stock / sample in stock</option><option value="unavailable">Out of stock / sample out</option></select><select aria-label="Filter by price" value={priceRange} onChange={(event) => setPriceRange(event.target.value)}><option value="all">Any price</option><option value="under-1000">Under ₦1,000</option><option value="1000-5000">₦1,000–₦5,000</option><option value="5000-plus">Over ₦5,000</option></select></label>
            {locations.length > 0 && <label><MapPin size={15} /><select aria-label="Filter by location" value={location} onChange={(event) => setLocation(event.target.value)}><option value="all">All locations</option>{locations.map((place) => <option key={place} value={place}>{place}</option>)}</select></label>}
            <button className="cp-sort" onClick={() => setSortLowFirst((current) => !current)}><ArrowDownUp size={15} /> Price: {sortLowFirst ? 'Lowest first' : 'Highest first'}</button>
          </section>

          {loadingOffers ? <div className="cp-state"><span className="cp-spinner" />Loading pharmacy offers…</div>
            : offers.length === 0 ? <div className="cp-state"><PackageCheck size={22} /><strong>No offers found</strong><span>No pharmacy offers are available for this exact product yet.</span></div>
              : visibleOffers.length === 0 ? <div className="cp-state"><strong>No offers match these filters</strong><span>Try changing the location or availability filter.</span></div>
                : <div className="cp-offers">
                  {visibleOffers.map((offer) => {
                    const pharmacy = offer.pharmacy ?? {};
                    const cheapest = lowestVerifiedOffer?.id === offer.id;
                    const pharmacyName = pharmacy.name ?? 'Registered pharmacy';
                    const canMap = Number.isFinite(pharmacy.latitude) && Number.isFinite(pharmacy.longitude);
                    const mapHref = canMap ? `https://www.google.com/maps?q=${pharmacy.latitude},${pharmacy.longitude}` : null;
                    return <article className={`cp-offer ${cheapest ? 'cp-offer-cheapest' : ''}`} key={offer.id}>
                      <div className="cp-offer-pharmacy"><div className="cp-pharmacy-logo">{pharmacy.logoUrl ? <img src={pharmacy.logoUrl} alt={`${pharmacyName} logo`} /> : <Store size={19} />}</div><div><h3>{pharmacyName} {pharmacy.verified && <BadgeCheck className="cp-verified" size={15} aria-label="Verified pharmacy" />}</h3><span className="cp-pharmacy-type">{demoMode ? 'Demo pharmacy record' : pharmacy.verified ? 'Registered pharmacy' : 'Pharmacy listing'}</span></div></div>
                      <div className="cp-offer-product"><MedicineImage src={medicine.imageUrl} alt={medicine.name} /><div><strong>{medicine.name}</strong><span>{medicine.brand || medicine.genericName}</span><small>{medicine.strength} · {medicine.packSize}</small></div></div>
                      <div className="cp-offer-price"><strong>{formatPrice(offer.price)}</strong>{cheapest && <span className="cp-lowest"><Check size={13} /> Lowest verified in-stock</span>}{demoMode && <span className="cp-sample-tag">Sample price</span>}</div>
                      <div className="cp-offer-stock"><span className={isAvailable(offer) ? 'cp-in-stock' : 'cp-out-stock'}><i />{demoMode ? `Sample: ${isAvailable(offer) ? 'in stock' : 'out of stock'} (unverified)` : offer.verified && pharmacy.verified ? (isAvailable(offer) ? 'In stock' : 'Out of stock') : 'Availability unverified'}</span><small>{pharmacy.distanceKm != null && isNigerianPharmacyAddress(pharmacy) ? `${pharmacy.distanceKm} km away` : 'Distance unavailable'}</small></div>
                      <div className="cp-offer-address"><MapPin size={14} /><span>{demoMode ? 'Nigerian location not verified (demo record)' : pharmacy.address ?? 'Address unavailable'}{!demoMode && pharmacy.location ? `, ${pharmacy.location}` : ''}</span></div>
                      <div className="cp-offer-updated"><Clock3 size={13} /> Updated {demoMode ? 'sample data' : offer.updatedAt ? new Date(offer.updatedAt).toLocaleString('en-NG') : 'time unavailable'}</div>
                      <div className="cp-offer-actions"><button className="cp-details-button" onClick={() => setExpandedOffer(expandedOffer === offer.id ? null : offer.id)}>View pharmacy</button>{mapHref ? <a className="cp-map-button" href={mapHref} target="_blank" rel="noreferrer">View on map</a> : <span className="cp-map-unavailable" title="Verified Nigerian coordinates are not available">Map unavailable</span>}<button className="cp-cart-button" disabled={!pharmacy.id || !isAvailable(offer)} onClick={() => addOffer(offer)}><ShoppingCart size={14} /> {demoMode ? 'Add (demo)' : 'Add to cart'}</button><button className="cp-cart-button cp-order-button" disabled={!pharmacy.id || !isAvailable(offer)} onClick={() => requestOrder({ ...catalogMedicines.find((item) => item.id === medicine.id), ...medicine }, { ...offer, pharmacy })}>{demoMode ? 'Order now (demo)' : 'Order now'}</button></div>
                      {expandedOffer === offer.id && <div className="cp-pharmacy-details"><strong>Pharmacy details</strong><span>{pharmacyName}</span><span>{pharmacy.address ?? 'Address unavailable'}{pharmacy.location ? `, ${pharmacy.location}` : ''}</span><span>{pharmacy.phone ?? 'Phone number unavailable'}</span></div>}
                    </article>;
                  })}
                </div>}
          <p className="cp-accuracy-note"><BadgeCheck size={15} /> The lowest price badge appears only for verified, in-stock offers for this exact product and pack size.</p>
        </>}
      </section>
      <footer className="cp-footer">PharmCare · Medicine information and pharmacy offers should be confirmed with the pharmacy before purchase.</footer>
      {confirmationModal}
    </main>
  );
}

export default ComparePrices;
