import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import { BadgeCheck, LocateFixed, MapPin, Phone } from 'lucide-react'
import 'leaflet/dist/leaflet.css'
import './PharmacyMap.css'
import { distanceInMiles, getCoordinates, hasCoordinates, isInNigeria, isNigerianPharmacy, NIGERIA_BOUNDARY } from '../../utils/geo.js'

function markerIcon(pharmacy, selected) {
  return L.divIcon({
    className: `pharmacy-leaflet-icon${selected ? ' selected' : ''}`,
    html: `<span>${String(pharmacy.initials || 'Rx').replace(/[&<>"']/g, '')}</span>`,
    iconSize: [38, 42],
    iconAnchor: [19, 40],
  })
}

export default function PharmacyMap({ pharmacies, selectedId, onSelect, onLocationChange, location }) {
  const mapNode = useRef(null)
  const map = useRef(null)
  const pharmacyMarkers = useRef(new Map())
  const currentMarker = useRef(null)
  const [locationStatus, setLocationStatus] = useState('idle')
  const [locationError, setLocationError] = useState('')
  const selected = pharmacies.find((pharmacy) => pharmacy.id === selectedId) || pharmacies[0]
  const mappedPharmacies = useMemo(() => pharmacies.filter(isNigerianPharmacy), [pharmacies])
  const selectedDistance = selected && location ? distanceInMiles(location, selected) : null

  useEffect(() => {
    if (!mapNode.current || map.current) return undefined
    const instance = L.map(mapNode.current, { scrollWheelZoom: true, zoomControl: false, maxBounds: [[4.0, 2.2], [14.1, 14.9]], maxBoundsViscosity: 1 }).setView([9.082, 8.6753], 6)
    L.polygon([
      [[-1, 0], [19, 0], [19, 18], [-1, 18]],
      NIGERIA_BOUNDARY.geometry.coordinates[0].map(([longitude, latitude]) => [latitude, longitude]),
    ], { interactive: false, stroke: false, fillColor: '#20372b', fillOpacity: 0.35, fillRule: 'evenodd' }).addTo(instance)
    L.geoJSON(NIGERIA_BOUNDARY, { interactive: false, style: { color: '#26805a', weight: 2, fillColor: '#dcefe1', fillOpacity: 0.08 } }).addTo(instance)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(instance)
    L.control.zoom({ position: 'topright' }).addTo(instance)
    map.current = instance
    const markerRegistry = pharmacyMarkers.current
    const resizeObserver = new ResizeObserver(() => instance.invalidateSize())
    resizeObserver.observe(mapNode.current)
    return () => {
      resizeObserver.disconnect()
      markerRegistry.clear()
      currentMarker.current = null
      instance.remove()
      map.current = null
    }
  }, [])

  useEffect(() => {
    if (!map.current) return
    pharmacyMarkers.current.forEach((marker) => marker.remove())
    pharmacyMarkers.current.clear()
    mappedPharmacies.forEach((pharmacy) => {
      const coordinates = getCoordinates(pharmacy)
      const marker = L.marker([coordinates.latitude, coordinates.longitude], {
        icon: markerIcon(pharmacy, pharmacy.id === selected?.id),
        title: pharmacy.name,
        alt: `Select ${pharmacy.name}`,
      }).addTo(map.current)
      marker.bindPopup(`<strong>${String(pharmacy.name).replace(/[&<>"']/g, '')}</strong><br>${String(pharmacy.address || '').replace(/[&<>"']/g, '')}`)
      marker.on('click', () => {
        onSelect(pharmacy.id)
        map.current.panTo([coordinates.latitude, coordinates.longitude])
      })
      pharmacyMarkers.current.set(pharmacy.id, marker)
    })
  }, [mappedPharmacies, onSelect, selected?.id])

  useEffect(() => {
    if (!map.current) return
    if (location && isInNigeria(location)) {
      if (currentMarker.current) currentMarker.current.remove()
      currentMarker.current = L.circleMarker([location.latitude, location.longitude], {
        radius: 8, color: '#fff', weight: 3, fillColor: '#2877b8', fillOpacity: 1,
      }).addTo(map.current).bindPopup('Your current location')
      const bounds = L.latLngBounds([[location.latitude, location.longitude]])
      mappedPharmacies.forEach((pharmacy) => {
        const coordinates = getCoordinates(pharmacy)
        bounds.extend([coordinates.latitude, coordinates.longitude])
      })
      map.current.fitBounds(bounds.pad(0.2), { maxZoom: 14 })
      return
    }
    const points = mappedPharmacies.map((pharmacy) => {
      const coordinates = getCoordinates(pharmacy)
      return [coordinates.latitude, coordinates.longitude]
    })
    if (points.length === 1) map.current.setView(points[0], 13)
    else if (points.length > 1) map.current.fitBounds(L.latLngBounds(points).pad(0.15))
  }, [location, mappedPharmacies])

  function useCurrentLocation() {
    setLocationError('')
    if (!navigator.geolocation) {
      setLocationStatus('error')
      setLocationError('Location is not supported by this browser.')
      return
    }
    setLocationStatus('loading')
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const current = { latitude: coords.latitude, longitude: coords.longitude }
      if (!isInNigeria(current)) {
        setLocationStatus('error')
        setLocationError('Your current location is outside Nigeria. Nearby pharmacy search is limited to Nigerian locations.')
        return
      }
      onLocationChange(current)
      setLocationStatus('ready')
      map.current?.setView([current.latitude, current.longitude], 13)
    }, (error) => {
      setLocationStatus('error')
      setLocationError(error.code === error.PERMISSION_DENIED
        ? 'Location permission was denied. You can enable it in your browser settings.'
        : 'Your location could not be determined. Please try again.')
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 })
  }

  const directionsUrl = selected && hasCoordinates(selected)
    ? `https://www.google.com/maps/dir/?api=1${location && isInNigeria(location) ? `&origin=${location.latitude},${location.longitude}` : ''}&destination=${getCoordinates(selected).latitude},${getCoordinates(selected).longitude}`
    : ''

  return (
    <section className="pharmacy-map-section" aria-label="Nearby pharmacy map">
      <div className="pharmacy-map-heading">
        <div><span className="eyebrow">PHARMACY LOCATIONS</span><h2>Explore the neighborhood</h2></div>
        <span className="demo-map-label"><i />{pharmacies.some((pharmacy) => pharmacy.source === 'demo') ? 'Demo pharmacy records' : 'Pharmacy locations'}</span>
      </div>
      <div className="pharmacy-map-layout">
        <div className="pharmacy-map-canvas">
          <div ref={mapNode} className="pharmacy-leaflet-map" aria-label="OpenStreetMap showing pharmacies with available coordinates" />
          {!mappedPharmacies.length && <div className="map-coordinates-note">No pharmacy records currently have a verifiable Nigerian address and coordinates. Demo records are excluded from nearby results.</div>}
          <button type="button" className="map-locate-button" onClick={useCurrentLocation} disabled={locationStatus === 'loading'}><LocateFixed size={15} />{locationStatus === 'loading' ? 'Finding you…' : 'Use my current location'}</button>
          {locationError && <p className="map-location-error" role="alert">{locationError}</p>}
          {location && isInNigeria(location) && <span className="map-distance-note">Distances are calculated from your selected Nigerian location.</span>}
        </div>
        {selected ? <aside className="map-pharmacy-detail" aria-live="polite"><span className="eyebrow">SELECTED NIGERIAN PHARMACY</span><div className="map-detail-title"><span className={`pharmacy-profile-mark ${selected.color}`}>{selected.initials}</span><div><h3>{selected.name}</h3><span className="map-verified"><BadgeCheck size={14} /> {selected.verified ? 'Verified listing' : 'Verification unavailable'}</span></div></div><p className="map-detail-address"><MapPin size={15} />{selected.address}</p><p className="map-distance-value">{selectedDistance === null ? 'Distance unavailable' : `${(selectedDistance * 1.60934).toFixed(1)} km away`}</p>{selected.source === 'demo' && <p className="map-demo-note">Sample pharmacy record</p>}{selected.phone && <a className="map-contact" href={`tel:${selected.phone}`}><Phone size={15} />{selected.phone}</a>}{directionsUrl && <a className="map-directions" href={directionsUrl} target="_blank" rel="noreferrer">Get directions <MapPin size={14} /></a>}</aside> : <aside className="map-pharmacy-detail"><h3>No verified Nigerian pharmacy locations yet</h3><p>Nearby listings will appear when records include a Nigerian address and valid Nigerian coordinates.</p></aside>}
      </div>
    </section>
  )
}
