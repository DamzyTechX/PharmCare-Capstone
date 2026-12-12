import { requests, seedInventory } from '../data/mockData.js'

const read = (key, fallback) => {
  try {
    const stored = localStorage.getItem(`pharmcare:${key}`)
    return stored ? JSON.parse(stored) : fallback
  } catch {
    return fallback
  }
}

const write = (key, value) => {
  localStorage.setItem(`pharmcare:${key}`, JSON.stringify(value))
  return value
}

export const getInventory = () => read('inventory', seedInventory)
export const saveInventory = (items) => write('inventory', items)
export const getBatches = (medicineId, fallback) => read(`batches:${medicineId}`, fallback)
export const saveBatches = (medicineId, batches) => write(`batches:${medicineId}`, batches)
export const getRequests = () => read('requests', requests)
export const addRegistrationRequest = (details) => {
  const request = {
    id: `req-${String(Date.now()).slice(-6)}`,
    name: details.name,
    owner: details.owner,
    submitted: 'Just now',
    address: details.address,
    docs: 3,
    status: 'Under review',
    license: details.license,
    email: details.email,
    phone: details.phone,
  }
  return write('requests', [request, ...getRequests()])
}
export const updateRequest = (id, status) => write('requests', getRequests().map((request) => request.id === id ? { ...request, status } : request))
export const getUserStatus = (email, fallback) => read('user-status', {})[email] ?? fallback
export const toggleUserStatus = (email, fallback) => write('user-status', { ...read('user-status', {}), [email]: getUserStatus(email, fallback) === 'Active' ? 'Paused' : 'Active' })
export const getListingStatus = (id) => read('listing-status', {})[id] ?? 'Visible'
export const toggleListingStatus = (id) => write('listing-status', { ...read('listing-status', {}), [id]: getListingStatus(id) === 'Visible' ? 'Hidden' : 'Visible' })

export const DEMO_OTP = '123456'

export const createDemoOtp = ({ email, purpose }) => {
  write('otp-challenge', { email: email || '', purpose, code: DEMO_OTP, createdAt: Date.now() })
  return DEMO_OTP
}

export const getDemoOtpChallenge = () => read('otp-challenge', null)

export const verifyDemoOtp = (code) => {
  const challenge = getDemoOtpChallenge()
  return challenge?.code === code
}

export const clearDemoOtp = () => {
  localStorage.removeItem('pharmcare:otp-challenge')
}

export const createDemoSession = ({ role, email, name }) => write('session', { role, email: email || '', name: name || '', createdAt: Date.now() })

export const getDemoSession = () => read('session', null)

export const clearDemoSession = () => {
  localStorage.removeItem('pharmcare:session')
  return null
}

export const saveDemoPassword = (email, password) => {
  write('demo-passwords', { ...read('demo-passwords', {}), [email]: password })
  return true
}

const defaultCustomerProfile = {
  firstName: 'Jamie',
  lastName: 'Rivera',
  email: 'jamie.rivera@email.com',
  phone: '(555) 201-1128',
  neighborhood: 'Brooklyn, NY',
  priceAlerts: true,
  pharmacyUpdates: false,
}

export const getCustomerProfile = () => ({ ...defaultCustomerProfile, ...read('customer-profile', {}) })
export const saveCustomerProfile = (profile) => write('customer-profile', { ...getCustomerProfile(), ...profile })

const defaultPharmacyProfile = {
  name: 'Greenleaf Pharmacy',
  license: 'RX-NY-2026-0841',
  street: '24 Oak Street',
  city: 'Brooklyn',
  postalCode: '11201',
  phone: '(555) 201-4870',
  email: 'hello@greenleaf.example',
  hours: 'Mon-Sat, 9:00 AM-9:00 PM',
}

export const getPharmacyProfile = () => ({ ...defaultPharmacyProfile, ...read('pharmacy-profile', {}) })
export const savePharmacyProfile = (profile) => {
  const saved = write('pharmacy-profile', { ...getPharmacyProfile(), ...profile })
  write('public-pharmacy-p1', {
    name: saved.name,
    address: `${saved.street}, ${saved.city}`,
    phone: saved.phone,
    hours: saved.hours,
  })
  return saved
}
export const getPublicPharmacyOverrides = () => read('public-pharmacy-p1', {})
export const deleteInventoryItem = (id) => {
  const updated = getInventory().filter((item) => item.id !== id)
  saveInventory(updated)
  localStorage.removeItem(`pharmcare:batches:${id}`)
  return updated
}
export const deleteBatches = (medicineId) => {
  localStorage.removeItem(`pharmcare:batches:${medicineId}`)
  return []
}