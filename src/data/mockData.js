export const medicines = [
  { id: 'm1', name: 'Paracetamol', strength: '500 mg', form: 'Film-coated tablet', packSize: '24 tablets', brand: 'Pfizer', category: 'Pain relief', price: 1250, stock: 180, description: 'Pfizer Paracetamol 500 mg film-coated tablets for temporary pain relief and fever reduction.', image: 'P', imageUrl: '/images/products/paracetamol.jpg', imageAlt: 'Pfizer Paracetamol 500 mg film-coated tablets, 24 pack', color: 'mint', availability: 'In stock', pharmacyId: 'p1', pharmacyName: 'Greenleaf Pharmacy', samplePrice: true },
  { id: 'm2', name: 'Panadol', strength: '500 mg', form: 'Tablet', packSize: '30 tablets', brand: 'Panadol', category: 'Pain relief', price: 1800, stock: 64, description: 'Panadol Regular 500 mg paracetamol tablets for temporary pain and fever relief.', image: 'P', imageUrl: '/images/products/panadol.jpg', imageAlt: 'Panadol Regular 500 mg paracetamol tablets, 30 pack', color: 'blue', availability: 'In stock', pharmacyId: 'p2', pharmacyName: 'Cedar Care Pharmacy', samplePrice: true },
  { id: 'm3', name: 'Vitamin C', strength: '1000 mg', form: 'Tablet', packSize: '100 tablets', brand: 'Nature Made', category: 'Vitamins', price: 2400, stock: 92, description: 'Nature Made Extra Strength Vitamin C 1000 mg tablets.', image: 'V', imageUrl: '/images/products/vitamin-c.jpg', imageAlt: 'Nature Made Extra Strength Vitamin C 1000 mg bottle, 100 tablets', color: 'peach', availability: 'In stock', pharmacyId: 'p3', pharmacyName: 'Harbor Health Pharmacy', samplePrice: true },
  { id: 'm4', name: 'Amoxicillin', strength: '500 mg', form: 'Capsule', packSize: '21 capsules', brand: 'Brown & Burk', category: 'Antibiotic', price: 3200, stock: 47, description: 'Brown & Burk Amoxicillin 500 mg capsules. Prescription medicine; use only as directed by a healthcare professional.', image: 'A', imageUrl: '/images/products/amoxicillin.jpg', imageAlt: 'Brown & Burk Amoxicillin 500 mg capsules, 21 capsules', color: 'yellow', availability: 'Low stock', pharmacyId: 'p1', pharmacyName: 'Greenleaf Pharmacy', samplePrice: true },
  { id: 'm5', name: 'Cough Syrup', strength: '100 ml', form: 'Syrup', packSize: '100 ml bottle', brand: 'Benylin', category: 'Cold & cough', price: 2700, stock: 36, description: 'Benylin 4 Cough 100 ml syrup. Read the label and ask a pharmacist if unsure.', image: 'C', imageUrl: '/images/products/cough-syrup.jpg', imageAlt: 'Benylin 4 Cough syrup bottle, 100 ml', color: 'lilac', availability: 'In stock', pharmacyId: 'p2', pharmacyName: 'Cedar Care Pharmacy', samplePrice: true },
  { id: 'm6', name: 'Antiseptic', strength: '250 ml', form: 'Liquid', packSize: '250 ml bottle', brand: 'Dettol', category: 'First aid', price: 2200, stock: 125, description: 'Dettol Antiseptic Antibacterial Disinfectant Liquid, 250 ml.', image: 'A', imageUrl: '/images/products/antiseptic.jpg', imageAlt: 'Dettol Antiseptic Antibacterial Disinfectant Liquid, 250 ml', color: 'coral', availability: 'In stock', pharmacyId: 'p3', pharmacyName: 'Harbor Health Pharmacy', samplePrice: true },
  { id: 'm7', name: 'First Aid Kit', strength: '42 pieces', form: 'Kit', packSize: '42-piece kit', brand: 'Drugs Aid', category: 'First aid', price: 8500, stock: 28, description: 'Drugs Aid compact first aid kit containing 42 essential items.', image: 'F', imageUrl: '/images/products/first-aid-kit.jpg', imageAlt: 'Drugs Aid first aid kit, 42 pieces', color: 'mint', availability: 'Low stock', pharmacyId: 'p1', pharmacyName: 'Greenleaf Pharmacy', samplePrice: true },
  { id: 'm8', name: 'Blood Pressure Monitor', strength: 'HEM-FL31', form: 'Digital monitor', packSize: 'Upper arm cuff', brand: 'Omron', category: 'Medical devices', price: 25000, stock: 19, description: 'Omron HEM-FL31 digital upper-arm blood pressure monitor.', image: 'BP', imageUrl: '/images/products/blood-pressure-monitor.jpg', imageAlt: 'Omron HEM-FL31 digital upper-arm blood pressure monitor', color: 'blue', availability: 'Low stock', pharmacyId: 'p2', pharmacyName: 'Cedar Care Pharmacy', samplePrice: true },
  { id: 'm9', name: 'Thermometer', strength: 'Sensian 5', form: 'Forehead thermometer', packSize: 'With protective cap', brand: 'Braun', category: 'Medical devices', price: 6500, stock: 73, description: 'Braun Sensian 5 non-contact forehead thermometer.', image: 'T', imageUrl: '/images/products/thermometer.jpg', imageAlt: 'Braun Sensian 5 non-contact forehead thermometer', color: 'peach', availability: 'In stock', pharmacyId: 'p3', pharmacyName: 'Harbor Health Pharmacy', samplePrice: true },
  { id: 'm10', name: 'Face Masks', strength: '3-ply', form: 'Disposable mask', packSize: '50 masks', brand: 'SafeGuard', category: 'Protective care', price: 3000, stock: 140, description: 'SafeGuard disposable 3-ply face masks, 50 masks per box.', image: 'M', imageUrl: '/images/products/face-masks.jpg', imageAlt: 'SafeGuard disposable 3-ply face masks, 50 masks per box', color: 'yellow', availability: 'In stock', pharmacyId: 'p1', pharmacyName: 'Greenleaf Pharmacy', samplePrice: true },
]

export const pharmacies = [
  { id: 'p1', name: 'Greenleaf Pharmacy', address: 'Demo location — not verified for Nigeria', coordinates: null, source: 'demo', rating: null, reviews: null, verified: false, hours: null, initials: 'GL', color: 'mint', phone: null },
  { id: 'p2', name: 'Cedar Care Pharmacy', address: 'Demo location — not verified for Nigeria', coordinates: null, source: 'demo', rating: null, reviews: null, verified: false, hours: null, initials: 'CC', color: 'blue', phone: null },
  { id: 'p3', name: 'Harbor Health Pharmacy', address: 'Demo location — not verified for Nigeria', coordinates: null, source: 'demo', rating: null, reviews: null, verified: false, hours: null, initials: 'HH', color: 'peach', phone: null },
]

export const priceOffers = [
  { pharmacyId: 'p1', medicineId: 'm1', price: 1250, stock: 'In stock' },
  { pharmacyId: 'p2', medicineId: 'm1', price: 1380, stock: 'In stock' },
  { pharmacyId: 'p3', medicineId: 'm1', price: 1450, stock: 'Low stock' },
  { pharmacyId: 'p1', medicineId: 'm2', price: 1950, stock: 'In stock' },
  { pharmacyId: 'p2', medicineId: 'm2', price: 1800, stock: 'In stock' },
  { pharmacyId: 'p3', medicineId: 'm2', price: 2100, stock: 'In stock' },
  { pharmacyId: 'p1', medicineId: 'm3', price: 2500, stock: 'In stock' },
  { pharmacyId: 'p2', medicineId: 'm3', price: 2650, stock: 'In stock' },
  { pharmacyId: 'p3', medicineId: 'm3', price: 2400, stock: 'In stock' },
  { pharmacyId: 'p1', medicineId: 'm4', price: 3200, stock: 'Low stock' },
  { pharmacyId: 'p2', medicineId: 'm4', price: 3450, stock: 'In stock' },
  { pharmacyId: 'p3', medicineId: 'm4', price: 3600, stock: 'In stock' },
  { pharmacyId: 'p1', medicineId: 'm5', price: 2850, stock: 'In stock' },
  { pharmacyId: 'p2', medicineId: 'm5', price: 2700, stock: 'In stock' },
  { pharmacyId: 'p3', medicineId: 'm5', price: 2950, stock: 'Low stock' },
  { pharmacyId: 'p1', medicineId: 'm6', price: 2350, stock: 'In stock' },
  { pharmacyId: 'p2', medicineId: 'm6', price: 2250, stock: 'In stock' },
  { pharmacyId: 'p3', medicineId: 'm6', price: 2200, stock: 'In stock' },
  { pharmacyId: 'p1', medicineId: 'm7', price: 8500, stock: 'Low stock' },
  { pharmacyId: 'p2', medicineId: 'm7', price: 9200, stock: 'In stock' },
  { pharmacyId: 'p3', medicineId: 'm7', price: 8900, stock: 'In stock' },
  { pharmacyId: 'p1', medicineId: 'm8', price: 26500, stock: 'In stock' },
  { pharmacyId: 'p2', medicineId: 'm8', price: 25000, stock: 'Low stock' },
  { pharmacyId: 'p3', medicineId: 'm8', price: 27500, stock: 'In stock' },
  { pharmacyId: 'p1', medicineId: 'm9', price: 6800, stock: 'In stock' },
  { pharmacyId: 'p2', medicineId: 'm9', price: 7000, stock: 'In stock' },
  { pharmacyId: 'p3', medicineId: 'm9', price: 6500, stock: 'In stock' },
  { pharmacyId: 'p1', medicineId: 'm10', price: 3000, stock: 'In stock' },
  { pharmacyId: 'p2', medicineId: 'm10', price: 3250, stock: 'In stock' },
  { pharmacyId: 'p3', medicineId: 'm10', price: 3150, stock: 'Low stock' },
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
