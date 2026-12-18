import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { LocateFixed, MapPin, Search, X } from 'lucide-react'
import 'leaflet/dist/leaflet.css'
import './DeliveryLocationPicker.css'
import { isInNigeria, NIGERIA_BOUNDARY } from '../../utils/geo.js'
import { reverseNigerianLocation, searchNigerianLocations } from '../../services/nigeriaGeocoding.js'

const addressFromResult = (result) => result?.display_name || ''
const streetAddressFromResult = (result) => {
  const address = result?.address || {}
  return [address.house_number, address.road].filter(Boolean).join(' ')
    || address.pedestrian
    || address.footway
    || ''
}
const NIGERIA_CENTER = [9.082, 8.6753]
const NIGERIA_MAP_BOUNDS = [[4.0, 2.2], [14.1, 14.9]]

export default function DeliveryLocationPicker({ initialLocation, initialAddress, onSelect, onClose }) {
  const nodeRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const reverseRequestRef = useRef(0)
  const searchRequestRef = useRef(0)
  const safeInitialLocation = isInNigeria(initialLocation) ? initialLocation : null
  const lastValidPointRef = useRef(safeInitialLocation)
  const [point, setPoint] = useState(safeInitialLocation)
  const [address, setAddress] = useState(initialAddress || '')
  const [search, setSearch] = useState(initialAddress || '')
  const [mapStatus, setMapStatus] = useState('loading')
  const [locationStatus, setLocationStatus] = useState('idle')
  const [searchStatus, setSearchStatus] = useState('idle')
  const [pointVerification, setPointVerification] = useState(safeInitialLocation ? 'pending' : 'idle')
  const [message, setMessage] = useState('')

  function rejectLocation(text) {
    setSearchStatus('not-found')
    setMessage(text)
  }

  function handleMarkerDrag(event) {
    const position = event.target.getLatLng()
    const next = { latitude: position.lat, longitude: position.lng }
    if (!isInNigeria(next)) {
      const previous = lastValidPointRef.current
      if (previous) event.target.setLatLng([previous.latitude, previous.longitude])
      rejectLocation('That point is outside Nigeria. The delivery marker has been returned to the last valid Nigerian location.')
      return
    }
    lastValidPointRef.current = next
    setPoint(next)
    setAddress('')
    setSearchStatus('idle')
    setPointVerification('pending')
    setMessage('Nigerian coordinates selected. Enter a street address if reverse geocoding is unavailable.')
    reverseGeocode(next.latitude, next.longitude)
  }

  useEffect(() => {
    if (!nodeRef.current) return undefined
    let instance
    let tiles
    let mapErrorTimer
    try {
      instance = L.map(nodeRef.current, { scrollWheelZoom: true, zoomControl: true, maxBounds: NIGERIA_MAP_BOUNDS, maxBoundsViscosity: 1 })
        .setView(safeInitialLocation ? [safeInitialLocation.latitude, safeInitialLocation.longitude] : NIGERIA_CENTER, safeInitialLocation ? 14 : 6)
      L.polygon([
        [[-1, 0], [19, 0], [19, 18], [-1, 18]],
        NIGERIA_BOUNDARY.geometry.coordinates[0].map(([longitude, latitude]) => [latitude, longitude]),
      ], { interactive: false, stroke: false, fillColor: '#20372b', fillOpacity: 0.35, fillRule: 'evenodd' }).addTo(instance)
      L.geoJSON(NIGERIA_BOUNDARY, {
        interactive: false,
        style: { color: '#26805a', weight: 2, fillColor: '#dcefe1', fillOpacity: 0.08 },
      }).addTo(instance)
      tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(instance)
      tiles.once('load', () => setMapStatus('ready'))
      tiles.on('tileerror', () => setMapStatus('error'))
      mapRef.current = instance

      const setMarker = (latitude, longitude) => {
        const coordinates = { latitude, longitude }
        if (!isInNigeria(coordinates)) {
          rejectLocation('Choose a point inside the Nigeria boundary. Locations outside Nigeria cannot be selected for delivery.')
          return false
        }
        lastValidPointRef.current = coordinates
        setPoint(coordinates)
        setSearchStatus('idle')
        if (!markerRef.current) markerRef.current = L.marker([latitude, longitude], { draggable: true }).addTo(instance)
        markerRef.current.off('dragend').setLatLng([latitude, longitude]).on('dragend', handleMarkerDrag)
        instance.setView([latitude, longitude], Math.max(instance.getZoom(), 14))
        return true
      }

      instance.on('click', (event) => {
        if (setMarker(event.latlng.lat, event.latlng.lng)) reverseGeocode(event.latlng.lat, event.latlng.lng)
      })
      if (safeInitialLocation) {
        markerRef.current = L.marker([safeInitialLocation.latitude, safeInitialLocation.longitude], { draggable: true }).addTo(instance)
        markerRef.current.on('dragend', handleMarkerDrag)
        reverseGeocode(safeInitialLocation.latitude, safeInitialLocation.longitude)
      }
    } catch {
      mapErrorTimer = globalThis.setTimeout(() => {
        setMapStatus('error')
        setMessage('The map could not be loaded. You can still enter your delivery address manually.')
      }, 0)
    }
    return () => {
      globalThis.clearTimeout(mapErrorTimer)
      instance?.remove()
      markerRef.current = null
      mapRef.current = null
    }
  }, [safeInitialLocation])

  async function reverseGeocode(latitude, longitude) {
    const requestId = ++reverseRequestRef.current
    searchRequestRef.current += 1
    setPointVerification('pending')
    setSearchStatus('loading')
    setMessage('Looking up the selected map location…')
    try {
      const result = await reverseNigerianLocation(latitude, longitude)
      if (requestId !== reverseRequestRef.current) return
      if (!result) {
        setPoint(null)
        lastValidPointRef.current = null
        markerRef.current?.remove()
        markerRef.current = null
        setAddress('')
        setPointVerification('rejected')
        rejectLocation('This map result could not be verified as being in Nigeria, so it cannot be selected for delivery.')
        return
      }
      const resolvedAddress = addressFromResult(result)
      if (!resolvedAddress) throw new Error('No address found')
      setAddress(streetAddressFromResult(result))
      setSearch(resolvedAddress)
      setPointVerification('verified')
      setSearchStatus('ready')
      setMessage('Nigerian address found. You can edit it before continuing.')
    } catch {
      if (requestId !== reverseRequestRef.current) return
      setPointVerification('unverified')
      setSearchStatus('not-found')
      setMessage('This point could not be verified as being in Nigeria. Retry the lookup or search for a Nigerian address; unverified points cannot be used for delivery.')
    }
  }

  function selectPoint(latitude, longitude) {
    if (!isInNigeria({ latitude, longitude })) {
      rejectLocation('Only locations inside Nigeria can be selected for delivery.')
      return
    }
    lastValidPointRef.current = { latitude, longitude }
    setPoint({ latitude, longitude })
    setPointVerification('pending')
    if (!markerRef.current && mapRef.current) markerRef.current = L.marker([latitude, longitude], { draggable: true }).addTo(mapRef.current)
    markerRef.current?.off('dragend').setLatLng([latitude, longitude]).on('dragend', handleMarkerDrag)
    mapRef.current?.setView([latitude, longitude], 14)
    reverseGeocode(latitude, longitude)
  }

  function useCurrentLocation() {
    setMessage('')
    if (!navigator.geolocation) {
      setLocationStatus('error')
      setMessage('Location is not supported by this browser. Search for a Nigerian place to verify a delivery point.')
      return
    }
    setLocationStatus('loading')
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (!isInNigeria({ latitude: coords.latitude, longitude: coords.longitude })) {
        setLocationStatus('error')
        rejectLocation('Your current location is outside Nigeria. Choose a Nigerian delivery location instead.')
        return
      }
      setLocationStatus('ready')
      selectPoint(coords.latitude, coords.longitude)
    }, (error) => {
      setLocationStatus(error.code === error.PERMISSION_DENIED ? 'denied' : 'error')
      setMessage(error.code === error.PERMISSION_DENIED
        ? 'Location permission was denied. Enable it in browser settings or enter a Nigerian address manually.'
        : 'Your current location could not be determined. Search the map or enter the address manually.')
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 })
  }

  async function findAddress(event) {
    event.preventDefault()
    const requestId = ++searchRequestRef.current
    reverseRequestRef.current += 1
    if (!search.trim()) {
      rejectLocation('Enter a Nigerian state, city, area, or address to search for.')
      return
    }
    setSearchStatus('loading')
    setMessage('Searching Nigerian locations in OpenStreetMap…')
    try {
      const [result] = await searchNigerianLocations(search.trim())
      if (requestId !== searchRequestRef.current) return
      if (!result) {
        rejectLocation('No location inside Nigeria was found. International results are rejected; try a Nigerian state, city, or area.')
        return
      }
      const latitude = Number(result.lat)
      const longitude = Number(result.lon)
      const resolvedAddress = addressFromResult(result)
      if (!resolvedAddress || !isInNigeria({ latitude, longitude })) {
        rejectLocation('This result could not be verified as a Nigerian location and cannot be selected.')
        return
      }
      reverseRequestRef.current += 1
      lastValidPointRef.current = { latitude, longitude }
      setPoint({ latitude, longitude })
      setAddress(streetAddressFromResult(result))
      setSearch(resolvedAddress)
      setPointVerification('verified')
      if (!markerRef.current) markerRef.current = L.marker([latitude, longitude], { draggable: true }).addTo(mapRef.current)
      markerRef.current.off('dragend').setLatLng([latitude, longitude]).on('dragend', handleMarkerDrag)
      mapRef.current?.setView([latitude, longitude], 14)
      setSearchStatus('ready')
      setMessage('Nigerian location found. You can drag the marker within Nigeria to adjust it.')
    } catch {
      if (requestId !== searchRequestRef.current) return
      setSearchStatus('error')
      setPointVerification('unverified')
      setMessage('Location search is unavailable right now. An unverified point cannot be selected for delivery; try again when the location service is available.')
    }
  }

  return <div className="delivery-map-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="delivery-map-dialog" role="dialog" aria-modal="true" aria-labelledby="delivery-map-title">
      <header><div><span className="eyebrow">DELIVERY LOCATION</span><h2 id="delivery-map-title">Select location on map</h2></div><button type="button" className="icon-button" aria-label="Close map" onClick={onClose}><X size={18} /></button></header>
      <form className="delivery-map-search" onSubmit={findAddress}><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search for a delivery location in Nigeria" placeholder="Search a Nigerian state, city, area, or address" /><button className="button secondary small-button" type="submit" disabled={searchStatus === 'loading'}>Search</button></form>
      <div className="delivery-map-canvas"><div ref={nodeRef} className="delivery-leaflet-map" aria-label="OpenStreetMap with Nigeria boundary. Select a Nigerian delivery point." />{mapStatus === 'loading' && <div className="delivery-map-state" role="status">Loading map…</div>}{mapStatus === 'error' && <div className="delivery-map-state error" role="alert">Map tiles could not be loaded. Search and reverse-geocoding services must still verify the location before it can be selected.</div>}</div>
      <div className="delivery-map-controls"><button type="button" className="button secondary" onClick={useCurrentLocation} disabled={locationStatus === 'loading'}><LocateFixed size={15} />{locationStatus === 'loading' ? 'Finding location…' : 'Use My Current Location'}</button>{point && <span><MapPin size={14} /> {point.latitude.toFixed(5)}, {point.longitude.toFixed(5)}{pointVerification === 'verified' ? ' · Nigeria verified' : pointVerification === 'pending' ? ' · Verifying country…' : ' · Not verified'}</span>}</div>
      {message && <p className={`delivery-map-message ${searchStatus === 'not-found' || locationStatus === 'denied' || locationStatus === 'error' || mapStatus === 'error' ? 'error' : ''}`} role={searchStatus === 'error' || searchStatus === 'not-found' || locationStatus === 'denied' || locationStatus === 'error' || mapStatus === 'error' ? 'alert' : 'status'}>{message}</p>}
      <p className="delivery-map-attribution">Nigeria boundary based on Natural Earth. Map data © OpenStreetMap contributors; address search uses Nominatim restricted to Nigeria.</p>
      <footer><button type="button" className="button secondary" onClick={onClose}>Cancel</button><button type="button" className="button primary" disabled={!point || !isInNigeria(point) || pointVerification !== 'verified'} onClick={() => { onSelect({ ...point, address: address.trim() }); onClose() }}>Use selected location</button></footer>
    </section>
  </div>
}
