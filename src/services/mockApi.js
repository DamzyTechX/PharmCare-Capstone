import { requests, seedInventory } from '../data/mockData.js'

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
export const getUserStatus = (email, fallback) => read('user-status', {})[email] ?? fallback
export const toggleUserStatus = (email, fallback) => write('user-status', { ...read('user-status', {}), [email]: getUserStatus(email, fallback) === 'Active' ? 'Paused' : 'Active' })
export const getListingStatus = (id) => read('listing-status', {})[id] ?? 'Visible'
export const toggleListingStatus = (id) => write('listing-status', { ...read('listing-status', {}), [id]: getListingStatus(id) === 'Visible' ? 'Hidden' : 'Visible' })

export const getDemoLocation = () => read('demo-location', 'Brooklyn, NY')
export const saveDemoLocation = (location) => write('demo-location', location)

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
export const createDemoOrder = (cart) => {
  const items = cart.map((item) => ({
    medicineId: item.medicineId,
    pharmacyId: item.pharmacyId,
    price: Number(item.price),
    quantity: Number(item.quantity),
  }))
  const order = {
    id: `DEMO-${Date.now()}`,
    createdAt: new Date().toISOString(),
    items,
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    status: 'Demo order',
  }
  return write('customer-demo-orders', [order, ...getRecentOrders()].slice(0, 5))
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
    ? cart.map((item) => item === existing ? { ...item, quantity: item.quantity + quantity } : item)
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