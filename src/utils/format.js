export const formatNaira = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'Price unavailable'
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(Number(value))
}

export const formatDistance = (value) => value === null || value === undefined
  ? 'Distance unavailable'
  : `${Number(value).toFixed(Number(value) < 10 ? 1 : 0)} km`

export const formatDate = (value) => value
  ? new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium' }).format(new Date(value))
  : 'Not available'

export const titleCase = (value = '') => value
  .replaceAll('_', ' ')
  .replace(/\b\w/g, (character) => character.toUpperCase())

export const initialsFor = (value = '') => value.split(/\s+/).filter(Boolean).slice(0, 2)
  .map((word) => word[0]).join('').toUpperCase() || 'PC'
