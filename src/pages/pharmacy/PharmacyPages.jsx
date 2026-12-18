import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Boxes, CircleAlert, PackagePlus, Plus, Search, ShieldCheck, TrendingUp, Store } from 'lucide-react'
import { medicines } from '../../data/mockData.js'
import { deleteInventoryItem, getBatches, getInventory, getPharmacyProfile, saveBatches, saveInventory, savePharmacyProfile } from '../../services/mockApi.js'
import { EmptyState, MetricCard, PageHeading, ProductImage, SectionHeading, StatusPill } from '../../components/UI.jsx'
import { formatNaira } from '../../utils/formatCurrency.js'
import './PharmacyPages.css'

const monthKey = (value) => {
  if (/^\d{4}-\d{2}$/.test(value)) return value
  const parsed = new Date(`${value.split(' ')[0]} 1, ${value.split(' ')[1]}`)
  return Number.isNaN(parsed.getTime()) ? '9999-12' : `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}`
}

const monthLabel = (value) => /^\d{4}-\d{2}$/.test(value)
  ? new Date(`${value}-01T00:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  : value

function PharmacyPageContent({ page }) {
  if (page === 'dashboard') return <PharmacyDashboard />
  if (page === 'inventory') return <InventoryPage />
  if (page === 'batches') return <BatchPage />
  if (page === 'verification') return <VerificationPage />
  if (page === 'profile') return <PharmacyProfile />
  return <EmptyState title="Page not found">Choose a section from the pharmacy portal.</EmptyState>
}

export default function PharmacyPages({ page }) {
  return <div className="pharmacy-portal-page"><PharmacyPageContent page={page} /></div>
}

function PharmacyDashboard() {
  const inventory = getInventory()
  const lowStock = inventory.filter((item) => item.stock < 50)
  const active = inventory.filter((item) => item.active !== false)
  const inactive = inventory.length - active.length
  const recent = [...inventory].sort((a, b) => (b.updated === 'Just now' ? 1 : 0) - (a.updated === 'Just now' ? 1 : 0)).slice(0, 4)
  return <><PageHeading eyebrow="PHARMACY WORKSPACE Â· DEMO" title="Pharmacy overview" description="Review your sample listings, stock levels and recent inventory activity." action={<Link to="/pharmacy/inventory" className="button primary"><PackagePlus size={16} /> Update inventory</Link>} /><div className="metrics-grid"><MetricCard label="Medicine listings" value={inventory.length} note="Demo inventory records" icon={Boxes} /><MetricCard label="Active listings" value={active.length} note={`${inactive} inactive`} icon={Store} tone="blue" /><MetricCard label="Low stock" value={lowStock.length} note="Items below 50 units" icon={CircleAlert} tone="orange" /><MetricCard label="Application status" value="Demo" note="Verification must be confirmed by the service team" icon={ShieldCheck} /></div><div className="dashboard-section"><SectionHeading title="Inventory at a glance" action={<Link to="/pharmacy/inventory" className="inline-link">Manage inventory <ArrowRight size={14} /></Link>} /><div className="table-wrap"><table className="data-table"><thead><tr><th>MEDICINE</th><th>PRICE</th><th>STOCK</th><th>STATUS</th><th /></tr></thead><tbody>{recent.map((item) => <tr key={item.id}><td><strong>{item.name}</strong><small className="table-subline">{item.strength} Â· {item.form}</small></td><td>{formatNaira(item.price)}</td><td>{item.stock} units</td><td><StatusPill>{item.active === false ? 'Inactive' : item.stock < 50 ? 'Low stock' : 'In stock'}</StatusPill></td><td><Link className="table-action" to={`/pharmacy/inventory/${item.id}/batches`}>Batches <ArrowUpRight size={14} /></Link></td></tr>)}</tbody></table></div></div><section className="pharmacy-activity"><SectionHeading title="Recent activity" /><p>Inventory activity is based on changes saved in this browser. Connect the pharmacy API for shared, persistent activity.</p>{recent.length ? <ul>{recent.map((item) => <li key={item.id}><span className="activity-indicator" /><span><strong>{item.name}</strong><small>{item.updated || 'Seeded demo inventory'} Â· {item.stock} units Â· {item.active === false ? 'Inactive' : 'Active listing'}</small></span></li>)}</ul> : <EmptyState title="No inventory activity">Add or update a medicine listing to see activity here.</EmptyState>}</section><div className="portal-tip"><span><TrendingUp size={18} /></span><div><strong>Keep your listing up to date</strong><p>Accurate stock levels help customers make informed choices before visiting.</p></div><Link to="/pharmacy/inventory">Review inventory <ArrowRight size={14} /></Link></div></>
}

function InventoryPage() {
  const [inventory, setInventory] = useState(getInventory())
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [availability, setAvailability] = useState('all')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const categories = [...new Set(inventory.map((item) => item.category).filter(Boolean))]
  const visible = inventory.filter((item) => `${item.name} ${item.brand} ${item.sku}`.toLowerCase().includes(query.toLowerCase()) && (category === 'all' || item.category === category) && (availability === 'all' || (availability === 'active' ? item.active !== false : item.active === false)))

  function adjustStock(id, delta) {
    const item = inventory.find((entry) => entry.id === id)
    if (!item) {
      setError('That inventory item could not be found.')
      return
    }
    const nextStock = item.stock + delta
    if (!Number.isInteger(nextStock) || nextStock < 0) {
      setError('Stock cannot be negative.')
      return
    }
    const updated = inventory.map((entry) => entry.id === id ? { ...entry, stock: nextStock, updated: 'Just now' } : entry)
    setInventory(updated)
    saveInventory(updated)
    setError('')
    setNotice('Inventory quantity updated.')
  }

  function addItem(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('medicine') || '')
    const stock = Number(form.get('stock'))
    const expiry = String(form.get('expiry') || '')
    const price = Number(form.get('price'))
    if (!Number.isInteger(stock) || stock < 0) {
      setError('Enter a valid stock quantity of zero or more units.')
      return
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError('Enter a valid price greater than zero.')
      return
    }
    if (!expiry) {
      setError('Enter an earliest expiry date.')
      return
    }
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    if (monthKey(expiry) < currentMonth) {
      setError('Earliest expiry must be in the current month or later.')
      return
    }
    if (inventory.some((item) => item.name === name)) {
      setError(`${name} is already in inventory. Edit the existing item instead.`)
      return
    }
    const base = medicines.find((item) => item.name === name)
    const item = { ...(base ?? medicines[0]), id: `custom-${Date.now()}`, name, stock, price, active: true, sku: `PC-${Math.floor(4000 + Math.random() * 5000)}`, expiry, updated: 'Just now' }
    const updated = [item, ...inventory]
    setInventory(updated)
    saveInventory(updated)
    setAdding(false)
    setError('')
    setNotice(`${name} added to inventory.`)
    event.currentTarget.reset()
  }

  function editItem(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const stock = Number(form.get('stock'))
    const expiry = String(form.get('expiry') || '')
    const sku = String(form.get('sku') || '').trim()
    const price = Number(form.get('price'))
    if (!Number.isInteger(stock) || stock < 0) {
      setError('Enter a valid stock quantity of zero or more units.')
      return
    }
    if (!expiry || !sku || !Number.isFinite(price) || price <= 0) {
      setError('Enter a valid price, SKU, and earliest expiry.')
      return
    }
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    if (monthKey(expiry) < currentMonth) {
      setError('Earliest expiry must be in the current month or later.')
      return
    }
    const updated = inventory.map((item) => item.id === editing.id ? { ...item, stock, sku, price, expiry, updated: 'Just now' } : item)
    setInventory(updated)
    saveInventory(updated)
    setEditing(null)
    setError('')
    setNotice(`${editing.name} inventory details updated.`)
  }

  function removeItem(item) {
    if (!window.confirm(`Remove ${item.name} from inventory?`)) return
    const updated = deleteInventoryItem(item.id)
    setInventory(updated)
    setEditing(null)
    setError('')
    setNotice(`${item.name} removed from inventory.`)
  }

  function toggleListing(item) {
    if (item.active !== false && !window.confirm(`Deactivate ${item.name}?`)) return
    const nextActive = item.active === false
    const updated = inventory.map((entry) => entry.id === item.id ? { ...entry, active: nextActive, updated: 'Just now' } : entry)
    setInventory(updated)
    saveInventory(updated)
    setNotice(`${item.name} listing ${nextActive ? 'activated' : 'deactivated'} in this demo.`)
    setError('')
  }

  return <><PageHeading eyebrow="PHARMACY OPERATIONS" title="Inventory management" description="Update listed stock so customers see accurate availability." action={<button className="button primary" onClick={() => setAdding(!adding)}><Plus size={16} /> Add medicine</button>} /><div className="inventory-summary"><span><Boxes size={18} /> {inventory.length} listed medicines</span><span><CircleAlert size={17} /> {inventory.filter((item) => item.stock < 50).length} need a restock</span><span className="inventory-sync"><ShieldCheck size={16} /> Saved in this browser</span></div>{error && <div className="notice-bar" role="alert"><CircleAlert size={16} />{error}<button onClick={() => setError('')} aria-label="Dismiss">Ã—</button></div>}{notice && <div className="notice-bar"><ShieldCheck size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">Ã—</button></div>}{adding && <form className="add-item-form" onSubmit={addItem}><strong>Add a medicine</strong><label>Medicine<select name="medicine" required>{medicines.map((item) => <option key={item.id}>{item.name}</option>)}</select></label><label>Price (NGN)<input name="price" type="number" min="0.01" step="0.01" defaultValue={medicines[0].price} required /></label><label>Units in stock<input name="stock" type="number" min="0" defaultValue="30" required /></label><label>Earliest expiry<input name="expiry" type="month" required /></label><button className="button primary">Add to inventory</button><button type="button" className="button quiet" onClick={() => setAdding(false)}>Cancel</button></form>}{editing && <form className="add-item-form" onSubmit={editItem}><strong>Edit {editing.name}</strong><label>SKU<input name="sku" defaultValue={editing.sku} required /></label><label>Price (NGN)<input name="price" type="number" min="0.01" step="0.01" defaultValue={editing.price} required /></label><label>Units in stock<input name="stock" type="number" min="0" defaultValue={editing.stock} required /></label><label>Earliest expiry<input name="expiry" type="month" defaultValue={editing.expiry?.match(/^\d{4}-\d{2}$/) ? editing.expiry : ''} required /></label><button className="button primary">Save changes</button><button type="button" className="button quiet" onClick={() => setEditing(null)}>Cancel</button></form>}<div className="list-toolbar"><form className="table-search" onSubmit={(event) => event.preventDefault()}><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search inventory" aria-label="Search inventory" /></form></div><div className="inventory-filters"><label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label>Listing status<select value={availability} onChange={(event) => setAvailability(event.target.value)}><option value="all">All listings</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label></div><div className="table-wrap"><table className="data-table inventory-table"><thead><tr><th>MEDICINE</th><th>PRICE</th><th>SKU</th><th>QUANTITY</th><th>EARLIEST EXPIRY</th><th>LAST UPDATED</th><th>STATUS</th><th /></tr></thead><tbody>{visible.map((item) => <tr key={item.id}><td><div className="pharmacy-inventory-product"><ProductImage medicine={item} /><span><strong>{item.name}</strong><small className="table-subline">{item.strength} · {item.form}</small></span></div></td><td>{formatNaira(item.price)}</td><td>{item.sku}</td><td><div className="quantity-stepper"><button aria-label={`Decrease ${item.name} stock`} onClick={() => adjustStock(item.id, -1)}>âˆ’</button><strong>{item.stock}</strong><button aria-label={`Increase ${item.name} stock`} onClick={() => adjustStock(item.id, 1)}>+</button></div></td><td>{item.expiry}</td><td>{item.updated}</td><td><StatusPill>{item.active === false ? 'Inactive' : item.stock === 0 ? 'Out of stock' : item.stock < 50 ? 'Low stock' : 'In stock'}</StatusPill></td><td><Link className="table-action" to={`/pharmacy/inventory/${item.id}/batches`}>Batches <ArrowUpRight size={14} /></Link><button type="button" className="button small-button secondary" onClick={() => { setEditing(item); setError(''); setNotice('') }}>Edit</button><button type="button" className="button small-button secondary" onClick={() => toggleListing(item)}>{item.active === false ? 'Activate' : 'Deactivate'}</button><button type="button" className="button small-button secondary" onClick={() => removeItem(item)}>Delete</button></td></tr>)}</tbody></table>{visible.length === 0 && <EmptyState title="No medicines match">Try another search term.</EmptyState>}</div><p className="data-footnote">This demo saves inventory updates in this browser only. Connect a pharmacy system to publish live stock data.</p></>
}

function BatchPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [inventory, setInventory] = useState(getInventory())
  const item = inventory.find((entry) => entry.id === id)
  const fallbackBatches = [
    { number: 'BT-01482', quantity: Math.floor((item?.stock ?? 0) * 0.62), expiry: item?.expiry ?? '', received: 'Oct 18, 2026', status: 'Active' },
    { number: 'BT-01319', quantity: Math.ceil((item?.stock ?? 0) * 0.38), expiry: 'Aug 2027', received: 'Aug 02, 2026', status: 'Active' },
  ]
  const [batches, setBatches] = useState(() => getBatches(id, fallbackBatches))
  const [adding, setAdding] = useState(false)
  const [editingBatch, setEditingBatch] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  function addBatch(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const quantity = Number(form.get('quantity'))
    const expiry = String(form.get('expiry') || '')
    if (!Number.isInteger(quantity) || quantity < 1) {
      setError('Batch quantity must be a whole number greater than zero.')
      return
    }
    if (!expiry) {
      setError('Expiry date is required.')
      return
    }
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    if (monthKey(expiry) < currentMonth) {
      setError('Batch expiry must be in the current month or later.')
      return
    }
    const batch = { number: `BT-${Math.floor(10000 + Math.random() * 89999)}`, quantity, received: 'Today', expiry, status: 'Active' }
    const updatedBatches = [...batches, batch]
    const activeQuantity = updatedBatches.filter((entry) => entry.status === 'Active').reduce((total, entry) => total + entry.quantity, 0)
    const activeExpiries = updatedBatches.filter((entry) => entry.status === 'Active').map((entry) => entry.expiry)
    const earliestExpiry = activeExpiries.sort((first, second) => monthKey(first).localeCompare(monthKey(second)))[0] ?? batch.expiry
    const updatedInventory = inventory.map((entry) => entry.id === id ? { ...entry, stock: activeQuantity, expiry: monthLabel(earliestExpiry), updated: 'Just now' } : entry)
    setBatches(updatedBatches)
    saveBatches(id, updatedBatches)
    setInventory(updatedInventory)
    saveInventory(updatedInventory)
    setAdding(false)
    setError('')
    setNotice(`${batch.quantity} units added from batch ${batch.number}.`)
    event.currentTarget.reset()
  }

  function toggleBatch(batch) {
    const status = batch.status === 'Active' ? 'Inactive' : 'Active'
    const updatedBatches = batches.map((entry) => entry.number === batch.number ? { ...entry, status } : entry)
    const activeQuantity = updatedBatches.filter((entry) => entry.status === 'Active').reduce((total, entry) => total + entry.quantity, 0)
    const activeExpiries = updatedBatches.filter((entry) => entry.status === 'Active').map((entry) => entry.expiry)
    const earliestExpiry = activeExpiries.sort((first, second) => monthKey(first).localeCompare(monthKey(second)))[0]
    const updatedInventory = inventory.map((entry) => entry.id === id ? { ...entry, stock: activeQuantity, expiry: earliestExpiry ? monthLabel(earliestExpiry) : 'No active batch', updated: 'Just now' } : entry)
    setBatches(updatedBatches)
    saveBatches(id, updatedBatches)
    setInventory(updatedInventory)
    saveInventory(updatedInventory)
    setError('')
    setNotice(`${batch.number} marked ${status.toLowerCase()}.`)
  }

  function editBatch(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const quantity = Number(form.get('quantity'))
    const expiry = String(form.get('expiry') || '')
    if (!Number.isInteger(quantity) || quantity < 1) {
      setError('Batch quantity must be a whole number greater than zero.')
      return
    }
    if (!expiry) {
      setError('Expiry date is required.')
      return
    }
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    if (monthKey(expiry) < currentMonth) {
      setError('Batch expiry must be in the current month or later.')
      return
    }
    const updatedBatches = batches.map((batch) => batch.number === editingBatch.number ? { ...batch, quantity, expiry } : batch)
    const activeQuantity = updatedBatches.filter((batch) => batch.status === 'Active').reduce((total, batch) => total + batch.quantity, 0)
    const activeExpiries = updatedBatches.filter((batch) => batch.status === 'Active').map((batch) => batch.expiry)
    const earliestExpiry = activeExpiries.sort((first, second) => monthKey(first).localeCompare(monthKey(second)))[0]
    setBatches(updatedBatches)
    saveBatches(id, updatedBatches)
    setInventory(inventory.map((entry) => entry.id === id ? { ...entry, stock: activeQuantity, expiry: earliestExpiry ? monthLabel(earliestExpiry) : 'No active batch', updated: 'Just now' } : entry))
    saveInventory(inventory.map((entry) => entry.id === id ? { ...entry, stock: activeQuantity, expiry: earliestExpiry ? monthLabel(earliestExpiry) : 'No active batch', updated: 'Just now' } : entry))
    setEditingBatch(null)
    setError('')
    setNotice(`${editingBatch.number} updated.`)
  }

  function deleteBatch(batch) {
    if (!window.confirm(`Delete batch ${batch.number}?`)) return
    const updatedBatches = batches.filter((entry) => entry.number !== batch.number)
    const activeQuantity = updatedBatches.filter((entry) => entry.status === 'Active').reduce((total, entry) => total + entry.quantity, 0)
    const activeExpiries = updatedBatches.filter((entry) => entry.status === 'Active').map((entry) => entry.expiry)
    const earliestExpiry = activeExpiries.sort((first, second) => monthKey(first).localeCompare(monthKey(second)))[0]
    setBatches(updatedBatches)
    saveBatches(id, updatedBatches)
    const updatedInventory = inventory.map((entry) => entry.id === id ? { ...entry, stock: activeQuantity, expiry: earliestExpiry ? monthLabel(earliestExpiry) : 'No active batch', updated: 'Just now' } : entry)
    setInventory(updatedInventory)
    saveInventory(updatedInventory)
    setEditingBatch(null)
    setError('')
    setNotice(`${batch.number} deleted.`)
  }

  const activeBatches = batches.filter((batch) => batch.status === 'Active')
  const nextExpiry = activeBatches.map((batch) => batch.expiry).sort((first, second) => monthKey(first).localeCompare(monthKey(second)))[0] ?? 'No active batches'

  if (!item) return <><PageHeading eyebrow="INVENTORY DETAILS" title="Medicine not found" description="This inventory item is not available." /><EmptyState title="Unknown inventory item"><Link to="/pharmacy/inventory">Return to inventory</Link></EmptyState></>
  return <><div className="back-row"><button onClick={() => navigate('/pharmacy/inventory')}>â† Inventory</button><span>Batch management</span></div><PageHeading eyebrow="INVENTORY DETAILS" title={item.name} description={`${item.strength} Â· ${item.form} Â· ${item.sku}`} action={<button className="button primary" onClick={() => setAdding(!adding)}><Plus size={16} /> Add batch</button>} />{error && <div className="notice-bar" role="alert"><CircleAlert size={16} />{error}<button onClick={() => setError('')} aria-label="Dismiss">Ã—</button></div>}{notice && <div className="notice-bar"><ShieldCheck size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">Ã—</button></div>}{adding && <form className="add-item-form" onSubmit={addBatch}><strong>Receive a new batch</strong><label>Quantity<input name="quantity" type="number" min="1" defaultValue="24" required /></label><label>Expiry date<input name="expiry" type="month" required /></label><button className="button primary">Save batch</button><button type="button" className="button quiet" onClick={() => setAdding(false)}>Cancel</button></form>}{editingBatch && <form className="add-item-form" onSubmit={editBatch}><strong>Edit {editingBatch.number}</strong><label>Quantity<input name="quantity" type="number" min="1" defaultValue={editingBatch.quantity} required /></label><label>Expiry date<input name="expiry" type="month" defaultValue={editingBatch.expiry?.match(/^\d{4}-\d{2}$/) ? editingBatch.expiry : ''} required /></label><button className="button primary">Save batch</button><button type="button" className="button quiet" onClick={() => setEditingBatch(null)}>Cancel</button></form>}<div className="metrics-grid batch-metrics"><MetricCard label="Total units" value={item.stock} note="Across active batches" icon={Boxes} /><MetricCard label="Active batches" value={activeBatches.length} note="Available for listing" icon={PackagePlus} tone="blue" /><MetricCard label="Next expiry" value={nextExpiry} note="Earliest active batch" icon={CircleAlert} tone="orange" /></div><div className="dashboard-section"><SectionHeading title="Batch records" /><div className="table-wrap"><table className="data-table"><thead><tr><th>BATCH NUMBER</th><th>QUANTITY</th><th>RECEIVED</th><th>EXPIRY DATE</th><th>STATUS</th><th /></tr></thead><tbody>{batches.map((batch) => <tr key={batch.number}><td><strong>{batch.number}</strong></td><td>{batch.quantity} units</td><td>{batch.received}</td><td>{batch.expiry}</td><td><StatusPill>{batch.status}</StatusPill></td><td><button className={`button small-button ${batch.status === 'Active' ? 'secondary' : 'primary'}`} onClick={() => toggleBatch(batch)}>{batch.status === 'Active' ? 'Deactivate' : 'Reactivate'}</button><button type="button" className="button small-button secondary" onClick={() => { setEditingBatch(batch); setError(''); setNotice('') }}>Edit</button><button type="button" className="button small-button secondary" onClick={() => deleteBatch(batch)}>Delete</button></td></tr>)}</tbody></table>{batches.length === 0 && <EmptyState title="No batches recorded">Add a batch to update this medicine inventory.</EmptyState>}</div></div><p className="data-footnote">Batch records and stock adjustments are mock data saved in this browser.</p></>
}

function VerificationPage() {
  return <><PageHeading eyebrow="PARTNER PROFILE" title="Verification status" description="Your verification helps customers make informed choices about local pharmacy listings." /><section className="verification-panel"><div className="verification-seal"><ShieldCheck size={27} /></div><div><StatusPill>Demo status</StatusPill><h2>Verification status requires confirmation</h2><p>This workspace has no connected verification service, so it cannot confirm an approval or review date. Contact the partner team for the current application status.</p></div><span className="verification-date">Not connected</span></section><div className="verification-content-grid"><section className="dashboard-section"><SectionHeading title="Review checklist" /><div className="verification-checks"><div className="check-item done"><span><ShieldCheck size={13} /></span><div><strong>Pharmacy license</strong><small>Verification is not connected in this demo.</small></div><StatusPill>Pending confirmation</StatusPill></div><div className="check-item done"><span><ShieldCheck size={13} /></span><div><strong>Business registration</strong><small>Verification is not connected in this demo.</small></div><StatusPill>Pending confirmation</StatusPill></div><div className="check-item done"><span><ShieldCheck size={13} /></span><div><strong>Location and contact</strong><small>Details are editable locally; confirmation requires the service team.</small></div><StatusPill>Pending confirmation</StatusPill></div></div></section><aside className="info-panel"><h3>Need to update a document?</h3><p>Contact the PharmCare partner team if your licensing or business details change.</p><a className="inline-link" href="/contact-us">Contact partner support <ArrowRight size={14} /></a></aside></div></>
}

function PharmacyProfile() {
  const [profile, setProfile] = useState(getPharmacyProfile)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  function update(field, value) {
    setSaved(false)
    setError('')
    setProfile((current) => ({ ...current, [field]: value }))
  }

  function submit(event) {
    event.preventDefault()
    if (!profile.name.trim() || !profile.street.trim() || !profile.city.trim()) {
      setError('Pharmacy name, street address, and city are required.')
      return
    }
    savePharmacyProfile(profile)
    setSaved(true)
  }

  const initials = profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join('').toUpperCase()
  return <><PageHeading eyebrow="PARTNER PROFILE" title="Pharmacy profile" description="This information appears in your public pharmacy listing." action={<button type="submit" form="pharmacy-profile-form" className="button primary">Save profile</button>} /><div className="profile-layout"><aside className="profile-summary pharmacy-profile-summary"><span className="pharmacy-profile-mark mint">{initials || 'PH'}</span><h2>{profile.name}</h2><StatusPill>Demo profile</StatusPill><p>{profile.street}, {profile.city}</p></aside><form id="pharmacy-profile-form" className="settings-form" onSubmit={submit}><SectionHeading title="Public information" /><div className="form-grid"><label>Pharmacy name<input value={profile.name} onChange={(event) => update('name', event.target.value)} required /></label><label>License number<input value={profile.license} onChange={(event) => update('license', event.target.value)} required /></label><label className="full-field">Street address<input value={profile.street} onChange={(event) => update('street', event.target.value)} required /></label><label>City<input value={profile.city} onChange={(event) => update('city', event.target.value)} required /></label><label>Postal code<input value={profile.postalCode} onChange={(event) => update('postalCode', event.target.value)} required /></label><label>Phone<input type="tel" value={profile.phone} onChange={(event) => update('phone', event.target.value)} /></label><label>Email<input type="email" value={profile.email} onChange={(event) => update('email', event.target.value)} /></label><label className="full-field">Opening hours<input value={profile.hours} onChange={(event) => update('hours', event.target.value)} required /></label></div>{error && <p className="form-success" role="alert">{error}</p>}{saved && <p className="form-success" role="status">Profile saved in this browser demo. It has not been sent to a backend.</p>}<button type="submit" className="button primary mobile-save">Save profile</button></form></div></>
}
