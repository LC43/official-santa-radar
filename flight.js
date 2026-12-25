import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import { original } from './words.js'

export const $ = (id) => document.getElementById(id)
export let state
let offset = 0,
  words,
  format,
  regions,
  variables
export const now = () => Date.now() + offset
export const localTime = (timestamp) => format.format(timestamp)
export const pad = (n) => String(n).padStart(2, '0')
export function duration(seconds) {
  const minutes = Math.floor(seconds / 60)
  return (
    (minutes >= 60 ? `${pad(Math.floor(minutes / 60))}:` : '') +
    `${pad(minutes % 60)}:${pad(seconds % 60)}`
  )
}
export function cityName(place) {
  return place.name === 'Lisbon' && state.locale.startsWith('pt') ? 'Lisboa' : place.name
}
export const countryName = (place) => regions.of(place.country)
export const t = (key) =>
  words[key].replace(/\{(city|country|duration|arrival|zone)\}/g, (_, name) => variables[name])

function apply(newState) {
  const previous = state
  const scheduled = !newState.arrival
  state = {
    ...newState,
    scheduled,
    arrival: newState.arrival || Date.UTC(2026, 11, 24, 23),
    seconds: newState.seconds || 480,
  }
  offset = newState.now - Date.now()
  const { locale, location, arrival, seconds } = state
  words = { ...original(locale), ...state.translations[locale] }
  regions = new Intl.DisplayNames(locale, { type: 'region' })
  format = new Intl.DateTimeFormat(locale, {
    timeZone: location.zone,
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  variables = {
    city: cityName(location),
    country: countryName(location),
    arrival: localTime(arrival),
    zone: location.zone,
    duration: duration(seconds),
  }
  document.documentElement.lang = locale
  document.documentElement.dir = new Intl.Locale(locale).textInfo?.direction || 'ltr'
  for (const el of document.querySelectorAll('[data-text]')) el.textContent = t(el.dataset.text)
  for (const el of document.querySelectorAll('[data-label]')) {
    const label = t(el.dataset.label)
    el.setAttribute('aria-label', label)
    el.title = label
  }
  $('offline').hidden = true
  return previous
}

export function connect(onUpdate) {
  const stream = new EventSource('/api/flight')
  stream.onmessage = (event) => {
    const previous = apply(JSON.parse(event.data))
    onUpdate(previous)
    document.body.hidden = false
  }
  stream.onerror = () => {
    $('offline').textContent = state
      ? t('disconnected')
      : original(document.documentElement.lang).disconnected
    $('offline').hidden = false
    document.body.hidden = false
  }
}
