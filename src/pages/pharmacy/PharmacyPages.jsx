import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Boxes, CircleAlert, PackagePlus, Plus, Search, ShieldCheck } from 'lucide-react'
import { inventoryApi, pharmacyApi, productApi } from '../../services/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { formatDate, formatNaira, titleCase } from '../../utils/format.js'
import { EmptyState, MetricCard, PageHeading, SectionHeading, StatusPill } from '../../components/UI.jsx'

function LoadingState({ error }) {
  return <EmptyState title={error ? 'Unable to load pharmacy data' : 'Loading pharmacy workspace'}>{error || 'The service may take a moment to wake up.'}</EmptyState>
}

function usePharmacyProfile() {
  const { token } = useAuth()
  const [pharmacy, setPharmacy] = useState(undefined)
  const [error, setError] = useState('')
  const reload = () => pharmacyApi.me(token)
    .then(setPharmacy)
    .catch((requestError) => {
      if (requestError.status === 404) setPharmacy(null)
      else setError(requestError.message)
    })
  useEffect(() => { reload() }, [token])
  return { pharmacy, error, reload }
}

function PharmacyDashboard() {
  const { token } = useAuth()
  const { pharmacy, error } = usePharmacyProfile()
  const [inventory, setInventory] = useState([])
  const [inventoryError, setInventoryError] = useState('')

  useEffect(() => {
    inventoryApi.list(token, { limit: 50 }).then((result) => setInventory(result.items)).catch((requestError) => setInventoryError(requestError.message))
  }, [token])

  if (pharmacy === undefined) return <LoadingState error={error} />
  if (pharmacy === null) return <><PageHeading eyebrow="PHARMACY ONBOARDING" title="Complete your pharmacy profile" description="Submit your PCN and superintendent-pharmacist details before managing listings." /><Link className="button primary" to="/pharmacy/profile">Start pharmacy registration <ArrowRight size={16} /></Link></>
  const lowStock = inventory.filter((item) => item.stockStatus === 'low_stock')
  return <><PageHeading eyebrow={pharmacy.pharmacyName.toUpperCase()} title="Pharmacy overview" description="Live listing, stock and verification information." action={<Link to="/pharmacy/inventory" className="button primary"><PackagePlus size={16} /> Manage inventory</Link>} /><div className="metrics-grid"><MetricCard label="Listed medicines" value={inventory.length} note="Inventory listings" icon={Boxes} /><MetricCard label="Low stock" value={lowStock.length} note="Based on active batches" icon={CircleAlert} tone="orange" /><MetricCard label="Verification" value={titleCase(pharmacy.verificationStatus)} note="PharmCare review status" icon={ShieldCheck} tone="blue" /></div>{inventoryError && <div className="notice-bar" role="alert">{inventoryError}</div>}<div className="dashboard-section"><SectionHeading title="Inventory at a glance" action={<Link to="/pharmacy/inventory" className="inline-link">Manage inventory <ArrowRight size={14} /></Link>} /><div className="table-wrap"><table className="data-table"><thead><tr><th>MEDICINE</th><th>PRICE</th><th>STOCK</th><th>STATUS</th><th /></tr></thead><tbody>{inventory.slice(0, 6).map((item) => <tr key={item._id}><td><strong>{item.product?.genericName}</strong><small className="table-subline">{item.product?.strength} · {titleCase(item.product?.dosageForm)}</small></td><td>{formatNaira(item.price)}</td><td>{item.availableQuantity} units</td><td><StatusPill>{titleCase(item.stockStatus)}</StatusPill></td><td><Link className="table-action" to={`/pharmacy/inventory/${item._id}/batches`}>Batches <ArrowUpRight size={14} /></Link></td></tr>)}</tbody></table>{!inventory.length && <EmptyState title="No inventory listings">Add a catalogue product after your pharmacy is verified.</EmptyState>}</div></div></>
}

function InventoryPage() {
  const { token } = useAuth()
  const [inventory, setInventory] = useState([])
  const [products, setProducts] = useState([])
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const load = () => inventoryApi.list(token, { limit: 50 }).then((result) => setInventory(result.items)).catch((requestError) => setError(requestError.message))
  useEffect(() => {
    load()
    productApi.list({ limit: 50 }).then((result) => setProducts(result.items)).catch((requestError) => setError(requestError.message))
  }, [token])

  async function addItem(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      await inventoryApi.create(token, { productId: form.get('productId'), price: Number(form.get('price')) })
      setAdding(false)
      setNotice('Medicine listing created. Add a batch to publish available stock.')
      load()
    } catch (requestError) { setError(requestError.message) }
  }

  async function editItem(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      await inventoryApi.update(token, editing._id, { price: Number(form.get('price')), listingStatus: form.get('listingStatus') })
      setEditing(null)
      setNotice('Listing updated.')
      load()
    } catch (requestError) { setError(requestError.message) }
  }

  const visible = inventory.filter((item) => `${item.product?.genericName} ${item.product?.brandName || ''}`.toLowerCase().includes(query.toLowerCase()))
  return <><PageHeading eyebrow="PHARMACY OPERATIONS" title="Inventory management" description="Manage catalogue listings, prices and batch-based stock." action={<button className="button primary" onClick={() => setAdding(!adding)}><Plus size={16} /> Add medicine</button>} />{error && <div className="notice-bar" role="alert">{error}<button onClick={() => setError('')}>×</button></div>}{notice && <div className="notice-bar">{notice}<button onClick={() => setNotice('')}>×</button></div>}{adding && <form className="add-item-form" onSubmit={addItem}><strong>Add catalogue medicine</strong><label>Medicine<select name="productId" required>{products.map((product) => <option key={product._id} value={product._id}>{product.genericName} · {product.strength} · {product.brandName || 'Generic'}</option>)}</select></label><label>Price (₦)<input name="price" type="number" min="1" step="1" required /></label><button className="button primary">Create listing</button><button type="button" className="button quiet" onClick={() => setAdding(false)}>Cancel</button></form>}{editing && <form className="add-item-form" onSubmit={editItem}><strong>Edit {editing.product?.genericName}</strong><label>Price (₦)<input name="price" type="number" min="1" defaultValue={editing.price} required /></label><label>Listing status<select name="listingStatus" defaultValue={editing.listingStatus}><option value="active">Active</option><option value="inactive">Inactive</option></select></label><button className="button primary">Save</button><button type="button" className="button quiet" onClick={() => setEditing(null)}>Cancel</button></form>}<div className="list-toolbar"><form className="table-search" onSubmit={(event) => event.preventDefault()}><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search inventory" /></form></div><div className="table-wrap"><table className="data-table inventory-table"><thead><tr><th>MEDICINE</th><th>PRICE</th><th>QUANTITY</th><th>UPDATED</th><th>STATUS</th><th /></tr></thead><tbody>{visible.map((item) => <tr key={item._id}><td><strong>{item.product?.genericName}</strong><small className="table-subline">{item.product?.strength} · {titleCase(item.product?.dosageForm)}</small></td><td>{formatNaira(item.price)}</td><td>{item.availableQuantity}</td><td>{formatDate(item.lastUpdatedAt)}</td><td><StatusPill>{titleCase(item.listingStatus)} · {titleCase(item.stockStatus)}</StatusPill></td><td><Link className="table-action" to={`/pharmacy/inventory/${item._id}/batches`}>Batches <ArrowUpRight size={14} /></Link><button type="button" className="button small-button secondary" onClick={() => setEditing(item)}>Edit</button></td></tr>)}</tbody></table>{!visible.length && <EmptyState title="No medicines found">Add a product from the central catalogue.</EmptyState>}</div></>
}

function BatchPage() {
  const { id } = useParams()
  const { token } = useAuth()
  const [batches, setBatches] = useState([])
  const [listing, setListing] = useState(null)
  const [editing, setEditing] = useState(null)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = () => Promise.all([inventoryApi.batches(token, id), inventoryApi.list(token, { limit: 50 })])
    .then(([batchItems, result]) => { setBatches(batchItems); setListing(result.items.find((item) => item._id === id)) })
    .catch((requestError) => setError(requestError.message))
  useEffect(() => { load() }, [id, token])

  async function addBatch(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      await inventoryApi.addBatch(token, id, { batchNumber: form.get('batchNumber'), quantity: Number(form.get('quantity')), expiryDate: new Date(`${form.get('expiryDate')}-01T12:00:00`).toISOString() })
      setAdding(false); setNotice('Batch added.'); load()
    } catch (requestError) { setError(requestError.message) }
  }

  async function editBatch(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      await inventoryApi.updateBatch(token, id, editing._id, { quantity: Number(form.get('quantity')), expiryDate: new Date(`${form.get('expiryDate')}-01T12:00:00`).toISOString() })
      setEditing(null); setNotice('Batch updated.'); load()
    } catch (requestError) { setError(requestError.message) }
  }

  if (!listing && !error) return <LoadingState />
  return <><div className="back-row"><Link to="/pharmacy/inventory">← Inventory</Link><span>Batch management</span></div><PageHeading eyebrow="INVENTORY DETAILS" title={listing?.product?.genericName || 'Batch records'} description={listing ? `${listing.product?.strength} · ${titleCase(listing.product?.dosageForm)}` : ''} action={<button className="button primary" onClick={() => setAdding(!adding)}><Plus size={16} /> Add batch</button>} />{error && <div className="notice-bar" role="alert">{error}</div>}{notice && <div className="notice-bar">{notice}</div>}{adding && <form className="add-item-form" onSubmit={addBatch}><label>Batch number<input name="batchNumber" required /></label><label>Quantity<input name="quantity" type="number" min="0" required /></label><label>Expiry month<input name="expiryDate" type="month" required /></label><button className="button primary">Add batch</button></form>}{editing && <form className="add-item-form" onSubmit={editBatch}><strong>Edit {editing.batchNumber}</strong><label>Quantity<input name="quantity" type="number" min="0" defaultValue={editing.quantity} required /></label><label>Expiry month<input name="expiryDate" type="month" defaultValue={String(editing.expiryDate).slice(0, 7)} required /></label><button className="button primary">Save batch</button><button type="button" className="button quiet" onClick={() => setEditing(null)}>Cancel</button></form>}<div className="metrics-grid batch-metrics"><MetricCard label="Available units" value={listing?.availableQuantity || 0} note="Unexpired batches" icon={Boxes} /><MetricCard label="Recorded batches" value={batches.length} icon={PackagePlus} tone="blue" /></div><div className="table-wrap"><table className="data-table"><thead><tr><th>BATCH NUMBER</th><th>QUANTITY</th><th>EXPIRY</th><th>STATUS</th><th /></tr></thead><tbody>{batches.map((batch) => <tr key={batch._id}><td><strong>{batch.batchNumber}</strong></td><td>{batch.quantity} units</td><td>{formatDate(batch.expiryDate)}</td><td><StatusPill>{batch.isExpired ? 'Expired' : 'Active'}</StatusPill></td><td>{!batch.isExpired && <button className="button small-button secondary" onClick={() => setEditing(batch)}>Edit</button>}</td></tr>)}</tbody></table>{!batches.length && <EmptyState title="No batches recorded">Add an unexpired batch to make stock available publicly.</EmptyState>}</div></>
}

function VerificationPage() {
  const { pharmacy, error } = usePharmacyProfile()
  if (pharmacy === undefined) return <LoadingState error={error} />
  if (!pharmacy) return <><PageHeading eyebrow="PHARMACY ONBOARDING" title="Registration not submitted" description="Complete your pharmacy profile first." /><Link className="button primary" to="/pharmacy/profile">Register pharmacy</Link></>
  return <><PageHeading eyebrow="PARTNER PROFILE" title="Verification status" description="Only verified, active pharmacies are visible in public discovery." /><section className="verification-panel"><div className="verification-seal"><ShieldCheck size={27} /></div><div><StatusPill>{titleCase(pharmacy.verificationStatus)}</StatusPill><h2>{pharmacy.pharmacyName}</h2><p>{pharmacy.verificationStatus === 'verified' ? 'Your pharmacy is visible to customers.' : 'Your submission is awaiting or requires administrative review.'}</p></div><span className="verification-date">Submitted {formatDate(pharmacy.createdAt)}</span></section></>
}

function PharmacyProfile() {
  const { token } = useAuth()
  const { pharmacy, error: loadError, reload } = usePharmacyProfile()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const latitude = form.get('latitude')
    const longitude = form.get('longitude')
    const body = {
      pharmacyName: form.get('pharmacyName'),
      address: form.get('address'),
      state: form.get('state'),
      lga: form.get('lga'),
      contactNumber: form.get('contactNumber'),
      email: form.get('email') || undefined,
      pcnRegistrationNumber: form.get('pcnRegistrationNumber'),
      superintendentPharmacist: {
        fullName: form.get('superintendentName'),
        registrationNumber: form.get('superintendentRegistration'),
        phoneNumber: form.get('superintendentPhone'),
        email: form.get('superintendentEmail') || undefined,
      },
      ...(latitude && longitude ? { latitude: Number(latitude), longitude: Number(longitude) } : {}),
    }
    try {
      if (pharmacy) await pharmacyApi.updateMe(token, body)
      else await pharmacyApi.register(token, body)
      setNotice(pharmacy ? 'Pharmacy profile updated.' : 'Pharmacy registration submitted for review.')
      reload()
    } catch (requestError) { setError(requestError.message) }
  }

  if (pharmacy === undefined) return <LoadingState error={loadError} />
  return <><PageHeading eyebrow="PARTNER PROFILE" title={pharmacy ? 'Pharmacy profile' : 'Register your pharmacy'} description="Use accurate PCN, location and superintendent-pharmacist information." action={pharmacy && <StatusPill>{titleCase(pharmacy.verificationStatus)}</StatusPill>} />{error && <div className="notice-bar" role="alert">{error}</div>}{notice && <div className="notice-bar">{notice}</div>}<form className="settings-form" onSubmit={submit}><SectionHeading title="Pharmacy information" /><div className="form-grid"><label>Pharmacy name<input name="pharmacyName" defaultValue={pharmacy?.pharmacyName || ''} required /></label><label>PCN registration number<input name="pcnRegistrationNumber" defaultValue={pharmacy?.pcnRegistrationNumber || ''} required /></label><label className="full-field">Street address<input name="address" defaultValue={pharmacy?.address || ''} required /></label><label>State<input name="state" defaultValue={pharmacy?.state || ''} placeholder="e.g. Lagos" required /></label><label>LGA<input name="lga" defaultValue={pharmacy?.lga || ''} placeholder="e.g. Ikeja" required /></label><label>Contact phone<input name="contactNumber" defaultValue={pharmacy?.contactNumber || ''} placeholder="+234 801 234 5678" required /></label><label>Email<input name="email" type="email" defaultValue={pharmacy?.email || ''} /></label><label>Latitude<input name="latitude" type="number" step="any" defaultValue={pharmacy?.latitude ?? ''} /></label><label>Longitude<input name="longitude" type="number" step="any" defaultValue={pharmacy?.longitude ?? ''} /></label></div><SectionHeading title="Superintendent pharmacist" /><div className="form-grid"><label>Full name<input name="superintendentName" defaultValue={pharmacy?.superintendentPharmacist?.fullName || ''} required /></label><label>Registration number<input name="superintendentRegistration" defaultValue={pharmacy?.superintendentPharmacist?.registrationNumber || ''} required /></label><label>Phone number<input name="superintendentPhone" defaultValue={pharmacy?.superintendentPharmacist?.phoneNumber || ''} required /></label><label>Email<input name="superintendentEmail" type="email" defaultValue={pharmacy?.superintendentPharmacist?.email || ''} /></label></div><button className="button primary">{pharmacy ? 'Save profile' : 'Submit for review'}</button></form></>
}

export default function PharmacyPages({ page }) {
  if (page === 'dashboard') return <PharmacyDashboard />
  if (page === 'inventory') return <InventoryPage />
  if (page === 'batches') return <BatchPage />
  if (page === 'verification') return <VerificationPage />
  if (page === 'profile') return <PharmacyProfile />
  return <EmptyState title="Page not found">Choose a section from the pharmacy portal.</EmptyState>
}
