export const createBuyNowPayload = (medicine, offer) => ({
  medicineId: medicine.id,
  medicineName: medicine.name,
  medicineBrand: medicine.brand,
  medicineStrength: medicine.strength,
  medicineForm: medicine.form,
  medicinePackSize: medicine.packSize,
  medicineImage: medicine.image,
  medicineImageUrl: medicine.imageUrl,
  medicineImageAlt: medicine.imageAlt,
  pharmacyId: offer.pharmacyId || offer.pharmacy?.id,
  pharmacyName: offer.pharmacy?.name || offer.pharmacyName || 'Selected pharmacy',
  price: Number(offer.price),
  quantity: 1,
})

export const customerProfileToDelivery = (profile) => ({
  name: [profile.firstName, profile.lastName].filter(Boolean).join(' ').trim(),
  email: profile.email || '',
  phone: profile.phone || '',
  address: profile.streetAddress || profile.residentialAddress || '',
  city: profile.city || '',
  area: profile.neighborhood || '',
  state: profile.state || '',
  country: 'Nigeria',
  instructions: profile.deliveryInstructions || '',
  latitude: profile.deliveryLatitude ?? '',
  longitude: profile.deliveryLongitude ?? '',
})

export const hasSavedDeliveryDetails = (delivery = {}) => (
  Boolean(
    delivery.name?.trim()
    && delivery.email?.trim()
    && delivery.phone?.trim()
    && delivery.address?.trim()
    && delivery.city?.trim()
    && delivery.area?.trim()
    && delivery.state?.trim()
    && delivery.country === 'Nigeria'
  )
)

const PENDING_ORDER_KEY = 'pharmcare:pending-order'

export const savePendingOrder = (order) => {
  sessionStorage.setItem(PENDING_ORDER_KEY, JSON.stringify(order))
  return order
}

export const getPendingOrder = () => {
  const pendingOrder = sessionStorage.getItem(PENDING_ORDER_KEY)
  return pendingOrder ? JSON.parse(pendingOrder) : null
}

export const clearPendingOrder = () => sessionStorage.removeItem(PENDING_ORDER_KEY)
