import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BadgeCheck, Building2, Check, CircleAlert, ClipboardList, FileCheck2, Flag, Search, ShieldCheck, Users, X, Settings } from 'lucide-react'
import { pharmacies, medicines as medicineData, priceOffers, users } from '../../data/mockData.js'
import { getAdminPreferences, getComplaints, getListingStatus, getRequests, getUserStatus, saveAdminPreferences, toggleListingStatus, toggleUserStatus, updateComplaint, updateRequest } from '../../services/mockApi.js'
import { EmptyState, MetricCard, PageHeading, SectionHeading, StatusPill } from '../../components/UI.jsx'
import './AdminPages.css'

export default function AdminPages({ page }) {
  let content
  if (page === 'dashboard') content = <AdminDashboard />
  else if (page === 'requests') content = <RegistrationRequests />
  else if (page === 'review') content = <ReviewRequest />
  else if (page === 'pharmacies') content = <PharmacyManagement />
  else if (page === 'listings') content = <MedicineListings />
  else if (page === 'users') content = <UserManagement />
  else if (page === 'reports') content = <ReportsPage />
  else if (page === 'flags') content = <FlaggedListings />
  else if (page === 'settings') content = <AdminSettings />
  else content = <EmptyState title="Page not found">Choose a section from the admin console.</EmptyState>
  return <div className={`admin-portal-page${getAdminPreferences().compactTables ? ' compact-admin-tables' : ''}`}>{content}</div>
}

function AdminDashboard() {
  const requests = getRequests()
  const reports = getComplaints()
  const verified = pharmacies.filter((pharmacy) => pharmacy.verified).length
  const activeUsers = users.filter((user) => getUserStatus(user.email, user.status) === 'Active').length
  const pending = requests.filter((request) => ['Under review', 'Needs information', 'Pending'].includes(request.status)).length
  const openReports = reports.filter((report) => report.status !== 'Resolved').length
  const latest = requests.slice(0, 4)
  return <><PageHeading eyebrow="PHARMCARE OPERATIONS · DEMO" title="Admin overview" description="Current summaries from the available pharmacy, application, user and report records." action={<Link className="button primary" to="/admin/requests"><ClipboardList size={16} /> Review applications</Link>} /><div className="metrics-grid"><MetricCard label="Pharmacies" value={pharmacies.length} note="Records in demo directory" icon={Building2} /><MetricCard label="Verified records" value={verified} note="Seed data status only" icon={BadgeCheck} /><MetricCard label="Pending applications" value={pending} note="Require review" icon={FileCheck2} tone="orange" /><MetricCard label="Active complaints" value={openReports} note="Unresolved demo reports" icon={Flag} tone="coral" /></div><div className="admin-dashboard-grid"><section className="dashboard-section"><SectionHeading title="Recent pharmacy applications" action={<Link className="inline-link" to="/admin/requests">View all <ArrowRight size={14} /></Link>} />{latest.length ? <div className="request-preview-list">{latest.map((request) => <Link className="request-preview" to={`/admin/requests/${request.id}`} key={request.id}><span className="request-icon"><Building2 size={17} /></span><span className="request-preview-info"><strong>{request.name}</strong><small>{request.owner} · {request.submitted}</small></span><StatusPill>{request.status}</StatusPill><ArrowUpRight size={15} /></Link>)}</div> : <EmptyState title="No applications">There are no application records in the demo data.</EmptyState>}</section><aside className="admin-activity"><span className="eyebrow">AVAILABLE PLATFORM ACTIVITY</span><strong>Local demo workspace</strong><p>Activity below is derived from the records currently available in this browser.</p><div className="activity-line"><span className="activity-check"><Users size={12} /></span><span>Active user records</span><small>{activeUsers}</small></div><div className="activity-line"><span className="activity-check"><Flag size={12} /></span><span>Unresolved reports</span><small>{openReports}</small></div><div className="activity-line"><span className="activity-check"><Building2 size={12} /></span><span>Pharmacy records</span><small>{pharmacies.length}</small></div></aside></div><div className="portal-tip"><span><ShieldCheck size={18} /></span><div><strong>Review status is not server verified</strong><p>Application and directory records are frontend demo data.</p></div><Link to="/admin/requests">Open review queue <ArrowRight size={14} /></Link></div></>
}

function RegistrationRequests() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const requests = getRequests().filter((request) => `${request.name} ${request.owner} ${request.address}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All' || (filter === 'Pending' ? ['Under review', 'Needs information', 'Pending'].includes(request.status) : request.status === filter)))
  const filters = ['All', 'Pending', 'Approved', 'Rejected']
  return <><PageHeading eyebrow="PHARMACY APPLICATIONS · DEMO" title="Registration requests" description="Search the available application records and open a record to review it." /><Toolbar query={query} setQuery={setQuery} placeholder="Search pharmacy, owner, or address" /><div className="filter-tabs small-tabs" role="group" aria-label="Filter applications">{filters.map((item) => <button type="button" key={item} className={filter === item ? 'selected' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div><div className="table-wrap"><table className="data-table"><thead><tr><th>PHARMACY</th><th>OWNER</th><th>SUBMITTED</th><th>DOCUMENT COUNT</th><th>STATUS</th><th /></tr></thead><tbody>{requests.map((request) => <tr key={request.id}><td><strong>{request.name}</strong><small className="table-subline">{request.address}</small></td><td>{request.owner}</td><td>{request.submitted}</td><td>{request.docs} listed files</td><td><StatusPill>{request.status}</StatusPill></td><td><Link className="table-action" to={`/admin/requests/${request.id}`}>Review <ArrowUpRight size={14} /></Link></td></tr>)}</tbody></table>{!requests.length && <EmptyState title="No applications match">Try a different search or status filter.</EmptyState>}</div><p className="data-footnote">Application decisions in this workspace are saved to browser-local demo data. No license is actually verified.</p></>
}

function ReviewRequest() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [request, setRequest] = useState(() => getRequests().find((entry) => entry.id === id))
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  if (!request) return <><PageHeading eyebrow="APPLICATION REVIEW" title="Application not found" description="This application ID does not exist in the available records." /><EmptyState title="No matching application"><Link to="/admin/requests">Return to applications</Link></EmptyState></>
  function decide(status) {
    if (!window.confirm(`Mark ${request.name} as ${status}? This changes demo data in this browser only.`)) return
    try {
      const updatedRequests = updateRequest(request.id, status)
      setRequest(updatedRequests.find((entry) => entry.id === request.id))
      setNotice(`${request.name} marked ${status.toLowerCase()} in this browser demo.`)
      setError('')
    } catch {
      setError('The demo status could not be updated.')
    }
  }
  return <><div className="back-row"><Link to="/admin/requests">← Registration requests</Link><span>Review application</span></div><PageHeading eyebrow={`APPLICATION ${request.id} · DEMO`} title={request.name} description="Review the application details provided in the demo record. Approval here is not a real-world verification." action={<StatusPill>{request.status}</StatusPill>} />{notice && <div className="notice-bar" role="status"><ShieldCheck size={16} />{notice}<button type="button" onClick={() => navigate('/admin/requests')}>Back to requests <ArrowRight size={14} /></button></div>}{error && <div className="notice-bar" role="alert">{error}</div>}<div className="review-grid"><div><section className="review-card"><SectionHeading title="Application information" /><div className="review-fields"><Field label="Pharmacy" value={request.name} /><Field label="Primary contact" value={request.owner} /><Field label="Address" value={request.address} /><Field label="Application ID" value={request.id} /><Field label="Submitted" value={request.submitted} /><Field label="License number" value={request.license || 'Not provided in demo record'} />{request.email && <Field label="Contact email" value={request.email} />}{request.phone && <Field label="Contact phone" value={request.phone} />}</div></section><section className="review-card documents-card"><SectionHeading title="Document records" action={<span>{request.docs} listed</span>} /><p className="data-footnote">Document files are not connected. The record only includes a file count, so no previews can be opened.</p></section></div><aside className="decision-card"><span className="decision-icon"><BadgeCheck size={20} /></span><h2>Demo review actions</h2><p>These controls update only this browser's mock application status.</p><button type="button" className="button primary decision-button" onClick={() => decide('Approved')}><Check size={16} /> Mark approved</button><button type="button" className="button reject-button" onClick={() => decide('Rejected')}><X size={16} /> Mark rejected</button><button type="button" className="decision-note" onClick={() => decide('Needs information')}>Request more information</button></aside></div></>
}

function PharmacyManagement() {
  const [, refresh] = useState(0)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null)
  const visible = pharmacies.filter((pharmacy) => {
    const listingStatus = getListingStatus(pharmacy.id)
    return `${pharmacy.name} ${pharmacy.address}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All' || (filter === 'Verified' ? pharmacy.verified : filter === 'Visible' ? listingStatus === 'Visible' : listingStatus === 'Hidden'))
  })
  function toggle(pharmacy) {
    const status = getListingStatus(pharmacy.id)
    if (!window.confirm(`${status === 'Visible' ? 'Hide' : 'Show'} ${pharmacy.name} in this browser demo?`)) return
    toggleListingStatus(pharmacy.id)
    refresh((current) => current + 1)
  }
  return <><PageHeading eyebrow="PHARMACY DIRECTORY · DEMO" title="Pharmacy records" description="Available pharmacy records and local listing visibility controls." /><div className="directory-summary"><span><strong>{pharmacies.length}</strong> Total records</span><span><strong>{pharmacies.filter((pharmacy) => pharmacy.verified).length}</strong> Seeded verified flags</span><span><strong>{pharmacies.filter((pharmacy) => getListingStatus(pharmacy.id) === 'Visible').length}</strong> Visible listings</span></div><Toolbar query={query} setQuery={setQuery} placeholder="Search pharmacy or location" /><div className="filter-tabs small-tabs" role="group" aria-label="Filter pharmacy records">{['All', 'Verified', 'Visible', 'Hidden'].map((item) => <button type="button" key={item} aria-pressed={filter === item} className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div><div className="table-wrap"><table className="data-table"><thead><tr><th>PHARMACY</th><th>LOCATION</th><th>RATING</th><th>VERIFICATION</th><th>LISTING</th><th /></tr></thead><tbody>{visible.map((pharmacy) => { const status = getListingStatus(pharmacy.id); return <tr key={pharmacy.id}><td><div className="table-pharmacy"><span className={`pharmacy-mark ${pharmacy.color} small`}>{pharmacy.initials}</span><span><strong>{pharmacy.name}</strong><small className="table-subline">{pharmacy.id}</small></span></div></td><td>{pharmacy.address}</td><td>{pharmacy.rating} ({pharmacy.reviews})</td><td><StatusPill>{pharmacy.verified ? 'Seeded verified' : 'Unverified'}</StatusPill></td><td><StatusPill>{status}</StatusPill></td><td><button type="button" className="button small-button secondary" onClick={() => setSelected(selected?.id === pharmacy.id ? null : pharmacy)}>{selected?.id === pharmacy.id ? 'Close details' : 'View details'}</button><button type="button" className="button small-button secondary" onClick={() => toggle(pharmacy)}>{status === 'Visible' ? 'Hide listing' : 'Show listing'}</button></td></tr> })}</tbody></table>{!visible.length && <EmptyState title="No pharmacies match">Try another search or filter.</EmptyState>}</div>{selected && <section className="review-card"><SectionHeading title={selected.name} /><div className="review-fields"><Field label="Address" value={selected.address} /><Field label="Phone" value={selected.phone} /><Field label="Hours" value={selected.hours} /><Field label="Verification flag in demo data" value={selected.verified ? 'Verified' : 'Unverified'} /></div></section>}<p className="data-footnote">Directory and verification values come from local demo records. Visibility changes are browser-local and do not modify verified status.</p></>
}

function MedicineListings() {
  const [, refresh] = useState(0)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  // Join through the existing demo catalog records; no new listing or price data is created.
  const visible = priceOffers.map((offer) => ({ offer, medicine: medicineData.find((item) => item.id === offer.medicineId), pharmacy: pharmacies.find((item) => item.id === offer.pharmacyId) })).filter(({ offer, medicine, pharmacy }) => medicine && pharmacy && `${medicine.name} ${medicine.brand} ${pharmacy.name}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All' || offer.stock === filter))
  function toggle(offer) {
    if (!window.confirm('Change this listing visibility in the browser demo?')) return
    toggleListingStatus(`offer-${offer.pharmacyId}-${offer.medicineId}`)
    refresh((current) => current + 1)
  }
  return <><PageHeading eyebrow="MEDICINE DIRECTORY · DEMO" title="Medicine listings" description="Review sample pharmacy offers and their stated stock labels." /><Toolbar query={query} setQuery={setQuery} placeholder="Search medicine or pharmacy" /><div className="filter-tabs small-tabs" role="group" aria-label="Filter medicine listings">{['All', 'In stock', 'Low stock'].map((item) => <button type="button" key={item} aria-pressed={filter === item} className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div><div className="table-wrap"><table className="data-table"><thead><tr><th>MEDICINE</th><th>PHARMACY</th><th>PRICE</th><th>AVAILABILITY</th><th>LISTING VISIBILITY</th><th /></tr></thead><tbody>{visible.map(({ offer, medicine, pharmacy }) => { const status = getListingStatus(`offer-${offer.pharmacyId}-${offer.medicineId}`); return <tr key={`${offer.pharmacyId}-${offer.medicineId}`}><td><strong>{medicine.name}</strong><small className="table-subline">{medicine.strength} · {medicine.form} · {medicine.packSize}</small></td><td>{pharmacy.name}</td><td>{new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(offer.price)}</td><td><StatusPill>{offer.stock}</StatusPill></td><td><StatusPill>{status}</StatusPill></td><td><button type="button" className="button small-button secondary" onClick={() => toggle(offer)}>{status === 'Visible' ? 'Deactivate' : 'Activate'}</button></td></tr> })}</tbody></table>{!visible.length && <EmptyState title="No listings match">Try another medicine or pharmacy search.</EmptyState>}</div><p className="data-footnote">Prices and availability are sample data. Visibility controls are stored locally and are not connected to live pharmacy listings.</p></>
}

function UserManagement() {
  const [, refresh] = useState(0)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const visible = users.filter((user) => {
    const status = getUserStatus(user.email, user.status)
    return `${user.name} ${user.email} ${user.type}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All' || status === filter)
  })
  function toggle(user) {
    const status = getUserStatus(user.email, user.status)
    if (!window.confirm(`${status === 'Active' ? 'Pause' : 'Reactivate'} ${user.name} in this browser demo?`)) return
    toggleUserStatus(user.email, user.status)
    refresh((current) => current + 1)
  }
  return <><PageHeading eyebrow="ACCOUNT ADMINISTRATION · DEMO" title="User accounts" description="Review account records available in local demo data." /><Toolbar query={query} setQuery={setQuery} placeholder="Search name, email, or account type" /><div className="filter-tabs small-tabs" role="group" aria-label="Filter users">{['All', 'Active', 'Paused', 'Pending'].map((item) => <button type="button" key={item} className={filter === item ? 'selected' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div><div className="table-wrap"><table className="data-table"><thead><tr><th>ACCOUNT</th><th>TYPE</th><th>JOINED</th><th>STATUS</th><th /></tr></thead><tbody>{visible.map((user) => { const status = getUserStatus(user.email, user.status); return <tr key={user.email}><td><strong>{user.name}</strong><small className="table-subline">{user.email}</small></td><td>{user.type}</td><td>{user.joined}</td><td><StatusPill>{status}</StatusPill></td><td><button type="button" className={`button small-button ${status === 'Active' ? 'secondary' : 'primary'}`} onClick={() => toggle(user)}>{status === 'Active' ? 'Pause account' : 'Reactivate'}</button></td></tr> })}</tbody></table>{!visible.length && <EmptyState title="No accounts match">Try another search or filter.</EmptyState>}</div><p className="data-footnote">Account status controls only change browser-local demo values. They do not affect real access.</p></>
}

function ReportsPage() {
  const [, refresh] = useState(0)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null)
  const [notice, setNotice] = useState('')
  const items = getComplaints()
  const visible = items.filter((item) => `${item.subject} ${item.from} ${item.id} ${item.reason || ''}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All' || item.status === filter))
  function update(item) {
    const status = item.status === 'Resolved' ? 'Open' : 'Resolved'
    if (!window.confirm(`${status === 'Resolved' ? 'Resolve' : 'Reopen'} ${item.id} in this browser demo?`)) return
    updateComplaint(item.id, status)
    refresh((current) => current + 1)
    setNotice(`${item.id} marked ${status.toLowerCase()} in this browser demo.`)
  }
  return <><PageHeading eyebrow="MEMBER SUPPORT · DEMO" title="Complaints & reports" description="Search, review and update the status of sample reports." /><div className="report-stats"><span><CircleAlert size={17} /><strong>{items.filter((item) => item.status !== 'Resolved').length}</strong> Open</span><span><Flag size={17} /><strong>{items.filter((item) => item.priority === 'High').length}</strong> High priority</span><span><ShieldCheck size={17} /><strong>{items.filter((item) => item.status === 'Resolved').length}</strong> Resolved demo reports</span></div><Toolbar query={query} setQuery={setQuery} placeholder="Search report, reporter, or reason" /><div className="filter-tabs small-tabs" role="group" aria-label="Filter complaints">{['All', 'Open', 'In review', 'Resolved'].map((item) => <button type="button" key={item} aria-pressed={filter === item} className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div>{notice && <div className="notice-bar" role="status">{notice}</div>}<div className="table-wrap"><table className="data-table"><thead><tr><th>REPORT</th><th>REPORTED BY</th><th>DATE</th><th>PRIORITY</th><th>STATUS</th><th /></tr></thead><tbody>{visible.map((item) => <tr key={item.id}><td><strong>{item.subject}</strong><small className="table-subline">{item.id}</small></td><td>{item.from}</td><td>{item.date}</td><td><StatusPill>{item.priority}</StatusPill></td><td><StatusPill>{item.status}</StatusPill></td><td><button type="button" className="table-action" onClick={() => setSelected(selected?.id === item.id ? null : item)}>{selected?.id === item.id ? 'Close details' : 'View details'} <ArrowRight size={14} /></button><button type="button" className="table-action" onClick={() => update(item)}>{item.status === 'Resolved' ? 'Reopen' : 'Resolve'}</button></td></tr>)}</tbody></table>{!visible.length && <EmptyState title="No reports match">Try a different search or status filter.</EmptyState>}</div>{selected && <section className="review-card"><SectionHeading title={`Report ${selected.id}`} /><div className="review-fields"><Field label="Subject" value={selected.subject} /><Field label="Reported by" value={selected.from} /><Field label="Date" value={selected.date} /><Field label="Reason" value={selected.reason || 'No additional reason is included in the demo record.'} /></div></section>}<p className="data-footnote">Report status updates are saved to browser-local demo data, not a support system.</p></>
}

function FlaggedListings() {
  return <><PageHeading eyebrow="LISTING REVIEW" title="Flagged listings" description="Review flagged listing records when they are available from a connected moderation source." /><EmptyState title="No flagged listing records available">The current demo data has no listing flags or flag reasons. No cases are fabricated here.</EmptyState><p className="data-footnote">Connect the moderation API to display flag reasons, evidence, and review actions.</p></>
}

function AdminSettings() {
  const [preferences, setPreferences] = useState(getAdminPreferences)
  const [notice, setNotice] = useState('')
  function save(event) {
    event.preventDefault()
    saveAdminPreferences(preferences)
    setNotice('Demo preferences saved in this browser only.')
  }
  return <><PageHeading eyebrow="ADMIN CONSOLE · DEMO" title="Settings" description="Local display preference. Account security and system configuration require backend support." /><form className="settings-form admin-settings-form" onSubmit={save}><SectionHeading title="Display preferences" /><label className="preference-row"><span><strong>Compact data tables</strong><small>Reduces row spacing in admin tables on this browser.</small></span><input type="checkbox" checked={preferences.compactTables} onChange={(event) => setPreferences({ ...preferences, compactTables: event.target.checked })} /></label>{notice && <p className="form-success" role="status">{notice}</p>}<button className="button primary" type="submit"><Settings size={15} /> Save preferences</button><p className="data-footnote">No password, security, account, or backend settings are configured here.</p></form></>
}

function Toolbar({ query, setQuery, placeholder }) {
  return <div className="list-toolbar"><form className="table-search" onSubmit={(event) => event.preventDefault()} role="search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={placeholder} aria-label={placeholder} /></form></div>
}

function Field({ label, value }) {
  return <div><small>{label.toUpperCase()}</small><strong>{value || 'Not provided'}</strong></div>
}
