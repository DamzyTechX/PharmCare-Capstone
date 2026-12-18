import { complaints, requests, seedInventory } from '../data/mockData.js'
import { isInNigeria } from '../utils/geo.js'

const read = (key, fallback) => {
  const stored = localStorage.getItem(`pharmcare:${key}`)
  return stored ? JSON.parse(stored) : fallback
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
export const getComplaints = () => read('admin-complaints', complaints)
export const updateComplaint = (id, status) => write('admin-complaints', getComplaints().map((complaint) => complaint.id === id ? { ...complaint, status } : complaint))
export const getAdminPreferences = () => read('admin-preferences', { compactTables: false, activityNotifications: true })
export const saveAdminPreferences = (preferences) => write('admin-preferences', preferences)
export const getUserStatus = (email, fallback) => read('user-status', {})[email] ?? fallback
export const toggleUserStatus = (email, fallback) => write('user-status', { ...read('user-status', {}), [email]: getUserStatus(email, fallback) === 'Active' ? 'Paused' : 'Active' })
export const getListingStatus = (id) => read('listing-status', {})[id] ?? 'Visible'
export const toggleListingStatus = (id) => write('listing-status', { ...read('listing-status', {}), [id]: getListingStatus(id) === 'Visible' ? 'Hidden' : 'Visible' })

export const getDemoLocation = () => {
  const location = read('customer-delivery-location', '')
  return /\b(brooklyn|manhattan|queens)(?:,\s*ny)?\b|\bnew york\b/i.test(location) ? '' : location
}
export const saveDemoLocation = (location) => write('customer-delivery-location', location)
export const getDemoLocationCoordinates = () => {
  const location = read('customer-delivery-coordinates', null)
  return isInNigeria(location) ? location : null
}
export const saveDemoLocationCoordinates = (location) => write('customer-delivery-coordinates', isInNigeria(location) ? location : null)

export const getFavoriteIds = () => read('favorite-products', [])
export const toggleFavorite = (medicineId) => {
  const ids = getFavoriteIds()
  const updated = ids.includes(medicineId) ? ids.filter((id) => id !== medicineId) : [...ids, medicineId]
  write('favorite-products', updated)
  return updated
}

export const getRecentlyViewedIds = () => read('recently-viewed-medicines', [])
export const recordRecentlyViewed = (medicineId) => {
  const updated = [medicineId, ...getRecentlyViewedIds().filter((id) => id !== medicineId)].slice(0, 6)
  return write('recently-viewed-medicines', updated)
}

export const getRecentOrders = () => read('customer-demo-orders', [])
export const createDemoOrder = (cart, delivery = {}, deliveryFee = 0, itemDetails = cart, paymentMethod = 'online_payment', paymentStatus = 'Awaiting Payment') => {
  const items = itemDetails.map((item) => ({
    medicineId: item.medicineId,
    pharmacyId: item.pharmacyId,
    name: item.name,
    image: item.image,
    imageUrl: item.imageUrl,
    imageAlt: item.imageAlt,
    pharmacyName: item.pharmacyName,
    price: Number(item.price),
    quantity: Number(item.quantity),
  }))
  const order = {
    id: `PC-${Date.now().toString(36).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    items,
    delivery,
    paymentMethod,
    paymentStatus: paymentStatus === 'Paid' ? 'Paid' : 'Awaiting Payment',
    deliveryFee: Number(deliveryFee) || 0,
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0) + (Number(deliveryFee) || 0),
    status: 'Pending',
    source: 'demo',
  }
  write('customer-demo-orders', [order, ...getRecentOrders()])
  return order
}

export const hasPreviewCustomerSession = () => sessionStorage.getItem('pharmcare:preview-customer') === 'true'
export const setPreviewCustomerSession = (signedIn) => {
  if (signedIn) sessionStorage.setItem('pharmcare:preview-customer', 'true')
  else sessionStorage.removeItem('pharmcare:preview-customer')
}

const notifyCartChanged = () => {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('pharmcare:cart-change'))
}

export const getCart = () => read('cart', [])
export const saveCart = (items) => {
  const saved = write('cart', items)
  notifyCartChanged()
  return saved
}
export const addToCart = ({ medicineId, pharmacyId, price, quantity = 1 }) => {
  const cart = getCart()
  const existing = cart.find((item) => item.medicineId === medicineId && item.pharmacyId === pharmacyId)
  const updated = existing
    ? cart.map((item) => item === existing ? { ...item, price: Number(price), quantity: item.quantity + quantity } : item)
    : [...cart, { medicineId, pharmacyId, price: Number(price), quantity: Number(quantity) }]
  return saveCart(updated)
}
export const updateCartQuantity = (medicineId, pharmacyId, quantity) => {
  const nextQuantity = Math.max(1, Number(quantity) || 1)
  return saveCart(getCart().map((item) => item.medicineId === medicineId && item.pharmacyId === pharmacyId ? { ...item, quantity: nextQuantity } : item))
}
export const removeFromCart = (medicineId, pharmacyId) => saveCart(getCart().filter((item) => !(item.medicineId === medicineId && item.pharmacyId === pharmacyId)))
export const clearCart = () => saveCart([])

const defaultCustomerProfile = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  country: 'Nigeria',
  streetAddress: '',
  state: '',
  city: '',
  neighborhood: '',
  deliveryInstructions: '',
  deliveryLatitude: '',
  deliveryLongitude: '',
  priceAlerts: true,
  pharmacyUpdates: false,
}

export const getCustomerProfile = () => {
  const profile = { ...defaultCustomerProfile, ...read('customer-profile', {}) }
  profile.streetAddress = profile.streetAddress || profile.residentialAddress || ''
  if (/\b(brooklyn|manhattan|queens)(?:,\s*ny)?\b|\bnew york\b/i.test(`${profile.streetAddress || ''} ${profile.neighborhood || ''} ${profile.city || ''} ${profile.state || ''}`)) {
    profile.streetAddress = ''
    profile.neighborhood = ''
    profile.city = ''
    profile.state = ''
  }
  const hasCoordinates = profile.deliveryLatitude !== '' || profile.deliveryLongitude !== ''
  if (hasCoordinates && !isInNigeria({ latitude: profile.deliveryLatitude, longitude: profile.deliveryLongitude })) {
    profile.deliveryLatitude = ''
    profile.deliveryLongitude = ''
  }
  profile.country = 'Nigeria'
  return profile
}
export const saveCustomerProfile = (profile) => {
  const updated = { ...getCustomerProfile(), ...profile, country: 'Nigeria' }
  const hasCoordinates = updated.deliveryLatitude !== '' || updated.deliveryLongitude !== ''
  if (hasCoordinates && !isInNigeria({ latitude: updated.deliveryLatitude, longitude: updated.deliveryLongitude })) {
    updated.deliveryLatitude = ''
    updated.deliveryLongitude = ''
  }
  return write('customer-profile', updated)
}

const defaultPharmacyProfile = {
  name: 'Greenleaf Pharmacy',
  license: 'RX-NG-DEMO-0841',
  street: '',
  city: '',
  state: '',
  country: 'Nigeria',
  postalCode: '',
  phone: '(555) 201-4870',
  email: 'hello@greenleaf.example',
  hours: 'Mon-Sat, 9:00 AM-9:00 PM',
}

export const getPharmacyProfile = () => {
  const profile = { ...defaultPharmacyProfile, ...read('pharmacy-profile', {}) }
  if (/\b(brooklyn|manhattan|queens)(?:,\s*ny)?\b|\bnew york\b/i.test(`${profile.street || ''} ${profile.city || ''} ${profile.state || ''}`)) {
    profile.street = ''
    profile.city = ''
    profile.state = ''
    profile.postalCode = ''
    profile.country = 'Nigeria'
  }
  if (/\bRX-NY\b/i.test(profile.license || '')) profile.license = defaultPharmacyProfile.license
  return profile
}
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
