import { isInNigeria, isNigerianLocationResult } from '../utils/geo.js'

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org'

export async function searchNigerianLocations(query, fetcher = fetch) {
  if (!String(query || '').trim()) return []
  const params = new URLSearchParams({
    format: 'jsonv2',
    addressdetails: '1',
    limit: '8',
    countrycodes: 'ng',
    q: String(query).trim(),
  })
  const response = await fetcher(`${NOMINATIM_BASE_URL}/search?${params}`, { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error('Nigeria location search is unavailable')
  const results = await response.json()
  return (Array.isArray(results) ? results : [])
    .filter(isNigerianLocationResult)
    .sort((first, second) => Number(second.importance || 0) - Number(first.importance || 0))
}

export async function reverseNigerianLocation(latitude, longitude, fetcher = fetch) {
  const point = { latitude: Number(latitude), longitude: Number(longitude) }
  if (!isInNigeria(point)) throw new Error('Selected coordinates are outside Nigeria')
  const params = new URLSearchParams({
    format: 'jsonv2',
    addressdetails: '1',
    lat: String(point.latitude),
    lon: String(point.longitude),
  })
  const response = await fetcher(`${NOMINATIM_BASE_URL}/reverse?${params}`, { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error('Nigeria address lookup is unavailable')
  const result = await response.json()
  if (!isNigerianLocationResult(result)) throw new Error('Reverse-geocoded location is not verified as Nigerian')
  return result
}
