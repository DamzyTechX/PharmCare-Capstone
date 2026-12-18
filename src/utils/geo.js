// Simplified Natural Earth outline of Nigeria, ordered as GeoJSON [longitude, latitude].
// Used for point validation and the visible country boundary; pharmacy/customer points
// must still come from verified records or an explicit customer selection.
export const NIGERIA_RING = [
  [8.500288, 4.771983], [7.462108, 4.412108], [7.082596, 4.464689], [6.698072, 4.240594],
  [5.898173, 4.262453], [5.362805, 4.887971], [5.033574, 5.611802], [4.325607, 6.270651],
  [3.57418, 6.2583], [2.691702, 6.258817], [2.749063, 7.870734], [2.723793, 8.506845],
  [2.912308, 9.137608], [3.220352, 9.444153], [3.705438, 10.06321], [3.60007, 10.332186],
  [3.797112, 10.734746], [3.572216, 11.327939], [3.61118, 11.660167], [3.680634, 12.552903],
  [3.967283, 12.956109], [4.107946, 13.531216], [4.368344, 13.747482], [5.443058, 13.865924],
  [6.445426, 13.492768], [6.820442, 13.115091], [7.330747, 13.098038], [7.804671, 13.343527],
  [9.014933, 12.826659], [9.524928, 12.851102], [10.114814, 13.277252], [10.701032, 13.246918],
  [10.989593, 13.387323], [11.527803, 13.32898], [12.302071, 13.037189], [13.083987, 13.596147],
  [13.318702, 13.556356], [13.995353, 12.461565], [14.181336, 12.483657], [14.577178, 12.085361],
  [14.468192, 11.904752], [14.415379, 11.572369], [13.57295, 10.798566], [13.308676, 10.160362],
  [13.1676, 9.640626], [12.955468, 9.417772], [12.753672, 8.717763], [12.218872, 8.305824],
  [12.063946, 7.799808], [11.839309, 7.397042], [11.745774, 6.981383], [11.058788, 6.644427],
  [10.497375, 7.055358], [10.118277, 7.03877], [9.522706, 6.453482], [9.233163, 6.444491],
  [8.757533, 5.479666], [8.500288, 4.771983],
]

export const NIGERIA_BOUNDARY = {
  type: 'Feature',
  properties: { name: 'Nigeria', iso_a2: 'NG' },
  geometry: { type: 'Polygon', coordinates: [NIGERIA_RING] },
}

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta',
  'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi',
  'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara',
]

const coordinatesOf = (record) => {
  const coordinates = record?.coordinates ?? record?.location?.coordinates ?? record
  const toNumber = (value) => value === null || value === undefined || value === '' ? Number.NaN : Number(value)
  if (Array.isArray(coordinates)) {
    const geoJsonPoint = record?.type === 'Point' || record?.location?.type === 'Point'
    return geoJsonPoint
      ? { latitude: toNumber(coordinates[1]), longitude: toNumber(coordinates[0]) }
      : { latitude: toNumber(coordinates[0]), longitude: toNumber(coordinates[1]) }
  }
  return {
    latitude: toNumber(coordinates?.latitude ?? coordinates?.lat),
    longitude: toNumber(coordinates?.longitude ?? coordinates?.lng ?? coordinates?.lon),
  }
}

function pointOnSegment(longitude, latitude, [x1, y1], [x2, y2]) {
  const cross = (latitude - y1) * (x2 - x1) - (longitude - x1) * (y2 - y1)
  if (Math.abs(cross) > 1e-8) return false
  return longitude >= Math.min(x1, x2) - 1e-8 && longitude <= Math.max(x1, x2) + 1e-8
    && latitude >= Math.min(y1, y2) - 1e-8 && latitude <= Math.max(y1, y2) + 1e-8
}

export function isInNigeria(point) {
  const { latitude, longitude } = coordinatesOf(point)
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return false
  let inside = false
  for (let index = 0, previous = NIGERIA_RING.length - 1; index < NIGERIA_RING.length; previous = index++) {
    const first = NIGERIA_RING[index]
    const second = NIGERIA_RING[previous]
    if (pointOnSegment(longitude, latitude, first, second)) return true
    const intersects = (first[1] > latitude) !== (second[1] > latitude)
      && longitude < ((second[0] - first[0]) * (latitude - first[1])) / (second[1] - first[1]) + first[0]
    if (intersects) inside = !inside
  }
  return inside
}

export function isNigerianLocationResult(result) {
  const countryCode = String(result?.address?.country_code ?? result?.country_code ?? '').toLowerCase()
  const countryName = String(result?.address?.country ?? result?.country ?? '').toLowerCase()
  const countryMatches = countryCode === 'ng' || countryName === 'nigeria'
  return countryMatches && isInNigeria({ latitude: result?.lat, longitude: result?.lon })
}

export function isNigerianPharmacyAddress(record) {
  const countryCode = String(record?.countryCode ?? record?.country_code ?? record?.location?.countryCode ?? record?.address?.country_code ?? '').toLowerCase()
  const countryName = String(typeof record?.country === 'string' ? record.country : record?.country?.name ?? record?.address?.country ?? '').toLowerCase()
  const textAddress = typeof record?.address === 'string' ? record.address : ''
  const namesNigeria = countryCode === 'ng' || countryName === 'nigeria' || /(?:^|,\s*)nigeria\s*$/i.test(textAddress)
  if (!namesNigeria) return false
  const coords = coordinatesOf(record)
  const hasAnyCoordinate = Number.isFinite(coords.latitude) || Number.isFinite(coords.longitude)
  return !hasAnyCoordinate || isInNigeria(coords)
}

export function hasCoordinates(record) {
  return isInNigeria(record)
}

export function isNigerianPharmacy(record) {
  if (!hasCoordinates(record)) return false
  return Boolean(record?.address || record?.street || record?.location?.address)
    && isNigerianPharmacyAddress(record)
}

export function distanceInMiles(from, to) {
  if (!isInNigeria(from) || !isInNigeria(to)) return null
  const origin = coordinatesOf(from)
  const destination = coordinatesOf(to)
  const radians = (degrees) => degrees * Math.PI / 180
  const latitudeDelta = radians(destination.latitude - origin.latitude)
  const longitudeDelta = radians(destination.longitude - origin.longitude)
  const arc = Math.min(1, Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(origin.latitude)) * Math.cos(radians(destination.latitude)) * Math.sin(longitudeDelta / 2) ** 2)
  return 3958.8 * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc))
}

export function getCoordinates(record) {
  return coordinatesOf(record)
}
