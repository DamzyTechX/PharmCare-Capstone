const API_BASE_URL = import.meta.env.VITE_PHARMACY_API_BASE_URL?.replace(/\/$/, '');

async function request(path, { signal } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`The pharmacy service returned ${response.status}.`);
  }

  return response.json();
}

export const isComparisonApiConfigured = Boolean(API_BASE_URL);

export async function searchMedicines(query, { signal } = {}) {
  if (!API_BASE_URL) return [];
  const result = await request(`/medicines?search=${encodeURIComponent(query)}`, { signal });
  return Array.isArray(result) ? result : result.medicines ?? [];
}

export async function getMedicineOffers(medicineId, { signal } = {}) {
  if (!API_BASE_URL) return [];
  const result = await request(`/medicines/${encodeURIComponent(medicineId)}/offers`, { signal });
  return Array.isArray(result) ? result : result.offers ?? [];
}

export function addOfferToCart(offer, medicine) {
  window.dispatchEvent(new CustomEvent('pharmcare:add-to-cart', {
    detail: { offer, medicine },
  }));
}
