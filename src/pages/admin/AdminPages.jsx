import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Building2, Check, CircleAlert, ClipboardList, FileCheck2, Flag, Search, ShieldCheck, Users, X } from 'lucide-react'
import { pharmacyApi, userApi } from '../../services/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { formatDate, titleCase } from '../../utils/format.js'
import { EmptyState, MetricCard, PageHeading, SectionHeading, StatusPill } from '../../components/UI.jsx'

function AdminLoading({ error }) {
  return <EmptyState title={error ? 'Unable to load administration data' : 'Loading administration data'}>{error || 'Please wait while PharmCare loads.'}</EmptyState>
}

function AdminDashboard() {
  const { token, user } = useAuth()
  const [pending, setPending] = useState([])
  const [users, setUsers] = useState(null)
  const [pharmacies, setPharmacies] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    Promise.all([pharmacyApi.pending(token), userApi.list(token, { limit: 1 }), pharmacyApi.list(token, { limit: 1 })])
      .then(([requests, userResult, pharmacyResult]) => { setPending(requests); setUsers(userResult.pagination.total); setPharmacies(pharmacyResult.pagination.total) })
      .catch((requestError) => setError(requestError.message))
  }, [token])
  if (users === null && !error) return <AdminLoading />
  return <><PageHeading eyebrow="PHARMCARE OPERATIONS" title={`Welcome, ${user?.firstName || 'Administrator'}`} description="Live account and pharmacy-review information." action={<Link className="button primary" to="/admin/requests"><ClipboardList size={16} /> Review requests</Link>} />{error && <div className="notice-bar" role="alert">{error}</div>}<div className="metrics-grid"><MetricCard label="Pharmacies" value={pharmacies ?? '—'} note="All registration statuses" icon={Building2} /><MetricCard label="Awaiting review" value={pending.length} note="Pending or needs information" icon={FileCheck2} tone="orange" /><MetricCard label="User accounts" value={users ?? '—'} note="Customers, partners and admins" icon={Users} tone="blue" /></div><div className="dashboard-section"><SectionHeading title="Registration requests" action={<Link className="inline-link" to="/admin/requests">View all <ArrowRight size={14} /></Link>} />{pending.slice(0, 5).map((request) => <Link className="request-preview" to={`/admin/requests/${request._id}`} key={request._id}><span className="request-icon"><Building2 size={17} /></span><span className="request-preview-info"><strong>{request.pharmacyName}</strong><small>{request.lga}, {request.state} · {formatDate(request.createdAt)}</small></span><StatusPill>{titleCase(request.verificationStatus)}</StatusPill><ArrowUpRight size={15} /></Link>)}{!pending.length && <EmptyState title="Review queue is clear">There are no pending pharmacy applications.</EmptyState>}</div></>
}

function RegistrationRequests() {
  const { token } = useAuth()
  const [items, setItems] = useState([])
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { pharmacyApi.pending(token).then(setItems).catch((requestError) => setError(requestError.message)) }, [token])
  const visible = items.filter((item) => `${item.pharmacyName} ${item.state} ${item.lga}`.toLowerCase().includes(query.toLowerCase()))
  return <><PageHeading eyebrow="PHARMACY VERIFICATION" title="Registration requests" description="Review live pharmacy submissions and PCN information." /><form className="table-search" onSubmit={(event) => event.preventDefault()}><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pharmacy, State or LGA" /></form>{error ? <AdminLoading error={error} /> : <div className="table-wrap"><table className="data-table"><thead><tr><th>PHARMACY</th><th>LOCATION</th><th>PCN NUMBER</th><th>SUBMITTED</th><th>STATUS</th><th /></tr></thead><tbody>{visible.map((request) => <tr key={request._id}><td><strong>{request.pharmacyName}</strong><small className="table-subline">{request.contactNumber}</small></td><td>{request.lga}, {request.state}</td><td>{request.pcnRegistrationNumber}</td><td>{formatDate(request.createdAt)}</td><td><StatusPill>{titleCase(request.verificationStatus)}</StatusPill></td><td><Link className="table-action" to={`/admin/requests/${request._id}`}>Review <ArrowUpRight size={14} /></Link></td></tr>)}</tbody></table>{!visible.length && <EmptyState title="No registration requests">The review queue is clear.</EmptyState>}</div>}</>
}

function ReviewRequest() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { token } = useAuth()
  const [request, setRequest] = useState(null)
  const [reason, setReason] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    pharmacyApi.list(token, { limit: 50 }).then((result) => {
      const match = result.items.find((item) => item._id === id)
      if (match) setRequest(match)
      else setError('Pharmacy application not found.')
    }).catch((requestError) => setError(requestError.message))
  }, [id, token])

  async function decide(action) {
    if (action !== 'approve' && !reason.trim()) {
      setError('Enter a reason before rejecting or requesting more information.')
      return
    }
    try {
      await pharmacyApi.decide(token, id, action, reason.trim())
      setNotice(`Decision saved: ${action.replace('-', ' ')}.`)
      setError('')
    } catch (requestError) { setError(requestError.message) }
  }

  if (!request) return <AdminLoading error={error} />
  return <><div className="back-row"><Link to="/admin/requests">← Registration requests</Link><span>Review application</span></div><PageHeading eyebrow={`APPLICATION ${request._id}`} title={request.pharmacyName} description="Confirm submitted information before making a verification decision." action={<StatusPill>{titleCase(request.verificationStatus)}</StatusPill>} />{error && <div className="notice-bar" role="alert">{error}</div>}{notice && <div className="notice-bar"><ShieldCheck size={16} />{notice}<button onClick={() => navigate('/admin/requests')}>Back to queue <ArrowRight size={14} /></button></div>}<div className="review-grid"><section className="review-card"><SectionHeading title="Pharmacy details" /><div className="review-fields"><div><small>PHARMACY</small><strong>{request.pharmacyName}</strong></div><div><small>PCN REGISTRATION</small><strong>{request.pcnRegistrationNumber}</strong></div><div><small>ADDRESS</small><strong>{request.address}, {request.lga}, {request.state}</strong></div><div><small>CONTACT</small><strong>{request.contactNumber}</strong></div><div><small>SUPERINTENDENT PHARMACIST</small><strong>{request.superintendentPharmacist?.fullName}</strong></div><div><small>PHARMACIST REGISTRATION</small><strong>{request.superintendentPharmacist?.registrationNumber}</strong></div></div></section><aside className="decision-card"><h2>Review decision</h2><p>Record a clear reason when rejecting or requesting more information.</p><label>Decision note<textarea value={reason} onChange={(event) => setReason(event.target.value)} rows="4" /></label><button className="button primary decision-button" onClick={() => decide('approve')}><Check size={16} /> Approve pharmacy</button><button className="button reject-button" onClick={() => decide('reject')}><X size={16} /> Reject application</button><button className="decision-note" onClick={() => decide('request-information')}>Request more information</button></aside></div></>
}

function PharmacyManagement() {
  const { token } = useAuth()
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { pharmacyApi.list(token, { limit: 50 }).then(setResult).catch((requestError) => setError(requestError.message)) }, [token])
  if (!result) return <AdminLoading error={error} />
  return <><PageHeading eyebrow="NETWORK DIRECTORY" title="Pharmacy listings" description="All pharmacy registrations and current verification states." /><div className="directory-summary"><span><strong>{result.pagination.total}</strong> Total registrations</span><span><strong>{result.items.filter((item) => item.verificationStatus === 'verified').length}</strong> Verified on this page</span></div><div className="table-wrap"><table className="data-table"><thead><tr><th>PHARMACY</th><th>LOCATION</th><th>PCN NUMBER</th><th>STATUS</th><th>UPDATED</th></tr></thead><tbody>{result.items.map((pharmacy) => <tr key={pharmacy._id}><td><strong>{pharmacy.pharmacyName}</strong><small className="table-subline">{pharmacy.contactNumber}</small></td><td>{pharmacy.lga}, {pharmacy.state}</td><td>{pharmacy.pcnRegistrationNumber}</td><td><StatusPill>{titleCase(pharmacy.verificationStatus)}</StatusPill></td><td>{formatDate(pharmacy.updatedAt)}</td></tr>)}</tbody></table></div></>
}

function UserManagement() {
  const { token } = useAuth()
  const [result, setResult] = useState(null)
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const load = () => userApi.list(token, { limit: 50 }).then(setResult).catch((requestError) => setError(requestError.message))
  useEffect(() => { load() }, [token])
  async function toggle(user) {
    try { await userApi.setStatus(token, user._id, !user.isActive); load() } catch (requestError) { setError(requestError.message) }
  }
  if (!result) return <AdminLoading error={error} />
  const visible = result.items.filter((user) => `${user.firstName} ${user.lastName} ${user.email}`.toLowerCase().includes(query.toLowerCase()))
  return <><PageHeading eyebrow="ACCOUNT ADMINISTRATION" title="User accounts" description="Review and manage live account access." /><form className="table-search" onSubmit={(event) => event.preventDefault()}><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or email" /></form>{error && <div className="notice-bar">{error}</div>}<div className="table-wrap"><table className="data-table"><thead><tr><th>ACCOUNT</th><th>ROLE</th><th>JOINED</th><th>VERIFICATION</th><th>STATUS</th><th /></tr></thead><tbody>{visible.map((user) => <tr key={user._id}><td><strong>{user.firstName} {user.lastName}</strong><small className="table-subline">{user.email}</small></td><td>{titleCase(user.role)}</td><td>{formatDate(user.createdAt)}</td><td><StatusPill>{user.isVerified ? 'Verified' : 'Unverified'}</StatusPill></td><td><StatusPill>{user.isActive ? 'Active' : 'Paused'}</StatusPill></td><td><button className="button small-button secondary" onClick={() => toggle(user)}>{user.isActive ? 'Pause account' : 'Reactivate'}</button></td></tr>)}</tbody></table></div></>
}

function ReportsPage() {
  return <><PageHeading eyebrow="MEMBER SUPPORT" title="Complaints & reports" description="This module requires a complaints data model and API before it can safely accept cases." /><div className="report-stats"><span><CircleAlert size={17} /><strong>Not enabled</strong> No mock reports are shown</span><span><Flag size={17} /><strong>Planned</strong> Backend workflow required</span></div><EmptyState title="Reports are not yet connected">Add a complaint model, evidence handling and audited resolution endpoints before enabling this screen.</EmptyState></>
}

export default function AdminPages({ page }) {
  if (page === 'dashboard') return <AdminDashboard />
  if (page === 'requests') return <RegistrationRequests />
  if (page === 'review') return <ReviewRequest />
  if (page === 'pharmacies') return <PharmacyManagement />
  if (page === 'users') return <UserManagement />
  if (page === 'reports') return <ReportsPage />
  return <EmptyState title="Page not found">Choose a section from the admin console.</EmptyState>
}
