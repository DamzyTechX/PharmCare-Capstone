export const medicines = [
  { id: 'm1', name: 'Paracetamol', strength: '500 mg', form: 'Tablet', brand: 'Panadol', category: 'Pain relief', price: 4.2, stock: 180, description: 'A widely used pain reliever and fever reducer. Compare local availability and prices before visiting.', image: 'P', color: 'mint' },
  { id: 'm2', name: 'Amoxicillin', strength: '500 mg', form: 'Capsule', brand: 'Generic', category: 'Antibiotic', price: 12.5, stock: 64, description: 'Prescription antibiotic. Use only as directed by a qualified healthcare professional.', image: 'A', color: 'blue' },
  { id: 'm3', name: 'Cetirizine', strength: '10 mg', form: 'Tablet', brand: 'Zyrtec', category: 'Allergy', price: 7.8, stock: 92, description: 'Antihistamine medicine used to help relieve allergy symptoms.', image: 'C', color: 'peach' },
  { id: 'm4', name: 'Vitamin D3', strength: '1000 IU', form: 'Softgel', brand: 'NatureMade', category: 'Vitamins', price: 9.4, stock: 47, description: 'Vitamin D supplement. Follow the directions on the product label or clinician guidance.', image: 'D', color: 'yellow' },
  { id: 'm5', name: 'Omeprazole', strength: '20 mg', form: 'Capsule', brand: 'Prilosec', category: 'Digestive health', price: 11.6, stock: 36, description: 'A proton pump inhibitor used for certain acid-related conditions.', image: 'O', color: 'lilac' },
  { id: 'm6', name: 'Ibuprofen', strength: '200 mg', form: 'Tablet', brand: 'Advil', category: 'Pain relief', price: 5.3, stock: 125, description: 'Nonsteroidal anti-inflammatory medicine. Read the label and ask a pharmacist if you are unsure.', image: 'I', color: 'coral' },
]

export const pharmacies = [
  { id: 'p1', name: 'Greenleaf Pharmacy', address: '24 Oak Street, Downtown', distance: '0.4 mi', rating: 4.9, reviews: 128, verified: true, hours: 'Open until 9:00 PM', initials: 'GL', color: 'mint', phone: '(555) 201-4870' },
  { id: 'p2', name: 'Cedar Care Pharmacy', address: '81 Market Avenue, West End', distance: '1.2 mi', rating: 4.7, reviews: 86, verified: true, hours: 'Open until 8:00 PM', initials: 'CC', color: 'blue', phone: '(555) 201-5582' },
  { id: 'p3', name: 'Harbor Health Pharmacy', address: '9 River Road, Riverside', distance: '2.1 mi', rating: 4.6, reviews: 53, verified: true, hours: 'Open until 7:00 PM', initials: 'HH', color: 'peach', phone: '(555) 201-6041' },
]

export const priceOffers = [
  { pharmacyId: 'p1', medicineId: 'm1', price: 3.8, stock: 'In stock' },
  { pharmacyId: 'p2', medicineId: 'm1', price: 4.2, stock: 'In stock' },
  { pharmacyId: 'p3', medicineId: 'm1', price: 4.6, stock: 'Low stock' },
  { pharmacyId: 'p1', medicineId: 'm2', price: 11.9, stock: 'In stock' },
  { pharmacyId: 'p2', medicineId: 'm2', price: 12.7, stock: 'In stock' },
  { pharmacyId: 'p3', medicineId: 'm2', price: 13.1, stock: 'In stock' },
  { pharmacyId: 'p1', medicineId: 'm3', price: 7.2, stock: 'In stock' },
  { pharmacyId: 'p2', medicineId: 'm3', price: 8.1, stock: 'In stock' },
  { pharmacyId: 'p3', medicineId: 'm3', price: 7.8, stock: 'In stock' },
  { pharmacyId: 'p1', medicineId: 'm4', price: 9.1, stock: 'In stock' },
]

export const requests = [
  { id: 'req-1042', name: 'Northstar Community Pharmacy', owner: 'Avery Johnson', submitted: 'Today, 9:42 AM', address: '142 Willow Lane, Northside', docs: 4, status: 'Under review' },
  { id: 'req-1041', name: 'WellSpring Pharmacy', owner: 'Morgan Lee', submitted: 'Yesterday', address: '62 Lakeview Drive, Midtown', docs: 5, status: 'Under review' },
  { id: 'req-1038', name: 'Parkside Medicines', owner: 'Taylor Brooks', submitted: 'Dec 6, 2026', address: '8 Park Street, East End', docs: 3, status: 'Needs information' },
]

export const seedInventory = medicines.slice(0, 5).map((medicine, index) => ({
  ...medicine,
  sku: `PC-${String(3308 + index * 17)}`,
  expiry: ['Mar 2027', 'Jun 2027', 'Aug 2027', 'Nov 2027', 'Jan 2028'][index],
  updated: index === 0 ? 'Today, 10:24 AM' : 'Yesterday',
}))

export const users = [
  { name: 'Jamie Rivera', email: 'jamie.rivera@email.com', joined: 'Nov 18, 2026', status: 'Active', type: 'Customer' },
  { name: 'Avery Johnson', email: 'avery@northstarpharmacy.com', joined: 'Nov 12, 2026', status: 'Active', type: 'Pharmacy owner' },
  { name: 'Morgan Lee', email: 'morgan@wellspringrx.com', joined: 'Oct 29, 2026', status: 'Pending', type: 'Pharmacy owner' },
  { name: 'Jordan Ellis', email: 'jordan.ellis@email.com', joined: 'Oct 23, 2026', status: 'Active', type: 'Customer' },
]

export const complaints = [
  { id: 'C-2881', subject: 'Price discrepancy reported', from: 'Jamie Rivera', date: 'Today', status: 'Open', priority: 'Normal' },
  { id: 'C-2877', subject: 'Incorrect pharmacy hours', from: 'Jordan Ellis', date: 'Yesterday', status: 'In review', priority: 'Low' },
  { id: 'C-2869', subject: 'Listing information update', from: 'Cedar Care Pharmacy', date: 'Dec 6', status: 'Resolved', priority: 'Low' },
]