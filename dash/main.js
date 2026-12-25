import {
  ArrowUpRight,
  Check,
  Languages,
  MapPin,
  Play,
  Plus,
  Rocket,
  Search,
  Timer,
  Volume2,
  Zap,
  createIcons,
} from 'lucide'
import { $, connect, cityName, countryName, duration, localTime, now, state, t } from '../flight.js'
import { groups, original, validLocale } from '../words.js'

createIcons({
  icons: { ArrowUpRight, Check, Languages, MapPin, Play, Plus, Rocket, Search, Timer, Volume2, Zap },
})
let noticeTimer
function notice(key, error = false) {
  $('notice').textContent = t(key)
  $('notice').hidden = false
  $('notice').classList.toggle('error', error)
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => ($('notice').hidden = true), 3400)
}
async function post(path, data, button, success) {
  button.disabled = true
  try {
    const response = await fetch('/api/' + path, {
      method: 'POST',
      headers: { 'X-Santa': 'dashboard' },
      body: data instanceof Blob ? data : JSON.stringify(data),
    })
    if (!response.ok) throw Error(response.status)
    await response.json()
    if (success) notice(success)
    return true
  } catch {
    notice(path.startsWith('sound/') ? 'audioError' : 'saveError', true)
    return false
  } finally {
    button.disabled = false
  }
}

function launch(seconds, button) {
  if (!Number.isInteger(seconds) || seconds < 1 || seconds > 86400) return notice('badTime', true)
  return post('timer', { seconds }, button)
}
$('five').onclick = () => launch(300, $('five'))
$('thirty').onclick = () => launch(30, $('thirty'))
$('custom').onsubmit = (event) => {
  event.preventDefault()
  if (!$('custom').checkValidity()) return notice('badTime', true)
  launch(Number($('minutes').value) * 60 + Number($('seconds').value), event.submitter)
}
let lastSecond
function refresh() {
  const left = Math.max(0, Math.ceil((state.arrival - now()) / 1000))
  if (left === lastSecond) return
  lastSecond = left
  $('clock').textContent = left ? duration(left) : localTime(state.arrival)
  $('mode').textContent = t(left ? 'remaining' : 'confirmed')
  $('flightInfo').textContent = left ? t('arrivalAt') : t('pin')
}

const input = $('city'),
  results = $('results')
let suggestions = [],
  active = -1,
  searchTimeout,
  searchRequest
function closeList() {
  clearTimeout(searchTimeout)
  searchRequest?.abort()
  active = -1
  suggestions = []
  results.hidden = true
  input.ariaExpanded = 'false'
  input.removeAttribute('aria-activedescendant')
}
function highlight(index) {
  active = index
  for (const [i, row] of Array.from(results.children).entries()) row.ariaSelected = String(i === index)
  const row = results.children[index]
  input.setAttribute('aria-activedescendant', row.id)
  row.scrollIntoView({ block: 'nearest' })
}
function listMessage(key) {
  const row = document.createElement('li')
  row.textContent = t(key)
  results.replaceChildren(row)
  results.hidden = false
  input.ariaExpanded = 'true'
}
async function choose(city) {
  closeList()
  if (await post('location', { id: city.id }, input)) input.value = ''
}
async function search(text) {
  searchRequest = new AbortController()
  const { signal } = searchRequest
  listMessage('searching')
  try {
    const response = await fetch('/api/cities?q=' + encodeURIComponent(text), { signal })
    if (!response.ok) throw Error(response.status)
    suggestions = await response.json()
    if (!suggestions.length) return listMessage('noCities')
    results.replaceChildren()
    for (const [index, place] of suggestions.entries()) {
      const row = document.createElement('li')
      row.role = 'option'
      row.id = 'city-' + index
      const parts = [cityName(place), countryName(place)]
      if (place.region && ['US', 'CA', 'BR', 'AU'].includes(place.country))
        parts.splice(1, 0, place.region)
      row.textContent = parts.join(', ')
      row.onpointerdown = (e) => e.preventDefault()
      row.onclick = () => choose(place)
      results.append(row)
    }
    highlight(0)
  } catch (error) {
    if (!signal.aborted) listMessage('saveError')
  }
}
input.oninput = () => {
  closeList()
  const text = input.value.trim()
  if (text.length >= 2) searchTimeout = setTimeout(() => search(text), 160)
}
input.onfocus = input.oninput
input.onblur = closeList
input.onkeydown = (e) => {
  if (e.key === 'Escape') closeList()
  if (!suggestions.length) return
  if (e.key === 'Enter') {
    e.preventDefault()
    choose(suggestions[active])
  }
  if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
    e.preventDefault()
    highlight((active + suggestions.length + (e.key === 'ArrowUp' ? -1 : 1)) % suggestions.length)
  }
}

let preview
function soundControls() {
  $('sounds').replaceChildren()
  for (const clip of ['countdown', 'arrival']) {
    const row = document.createElement('div')
    row.className = 'audio'
    const label = document.createElement('span')
    label.textContent = t(clip === 'countdown' ? 'onCountdown' : 'onArrival')
    row.append(label)
    const addButton = (key, handler) => {
      const button = document.createElement('button')
      button.textContent = t(key)
      button.ariaLabel = t(key) + ' · ' + label.textContent
      button.onclick = handler
      row.append(button)
      return button
    }
    const file = document.createElement('input')
    file.type = 'file'
    file.hidden = true
    file.accept = 'audio/mpeg,audio/ogg,audio/wav,audio/x-wav'
    const path = 'sound/' + clip
    const effect = state.sounds[clip]
    if (effect) {
      addButton('listen', async () => {
        preview?.pause()
        preview = new Audio(`/api/${path}?v=${effect.version}`)
        try {
          await preview.play()
        } catch {
          notice('audioError', true)
        }
      })
      addButton('remove', (event) => {
        preview?.pause()
        post(path, new Blob(), event.currentTarget, 'savedSound')
      })
    }
    const add = addButton(effect ? 'replace' : 'upload', () => file.click())
    file.onchange = async () => {
      const sound = file.files[0]
      if (!sound) return
      file.value = ''
      if (sound.size === 0 || sound.size > 4 * 1024 * 1024) return notice('audioError', true)
      const decoder = new AudioContext()
      try {
        await decoder.decodeAudioData(await sound.arrayBuffer())
      } catch {
        return notice('audioError', true)
      } finally {
        await decoder.close()
      }
      await post(path, sound, add, 'savedSound')
    }
    row.append(file)
    $('sounds').append(row)
  }
}

const drafts = new Map()
const locale = $('locale')
function populateLocales(selected) {
  const names = new Intl.DisplayNames(state.locale, { type: 'language' })
  locale.replaceChildren()
  for (const code of new Set([
    'pt-PT',
    'en',
    ...Object.keys(state.translations),
    ...drafts.keys(),
    selected,
  ])) {
    const name = names.of(code)
    locale.add(new Option(name[0].toLocaleUpperCase(state.locale) + name.slice(1), code))
  }
  locale.value = selected
}
function showEditor() {
  const code = locale.value
  const copy = drafts.get(code) ?? { ...original(code), ...state.translations[code] }
  $('editor').replaceChildren()
  for (const [group, items] of Object.entries(groups)) {
    const details = document.createElement('details')
    const summary = document.createElement('summary')
    summary.textContent = t(group)
    const fields = document.createElement('div')
    fields.className = 'fields'
    for (const key of Object.keys(items)) {
      const label = document.createElement('label')
      const reference = document.createElement('span')
      reference.textContent = original(state.locale)[key]
      const area = document.createElement('textarea')
      area.value = copy[key]
      area.name = key
      area.lang = code
      area.dir = 'auto'
      area.maxLength = 500
      area.rows = 1
      area.oninput = () => {
        copy[key] = area.value
        drafts.set(code, copy)
        $('dirty').hidden = false
      }
      label.append(reference, area)
      fields.append(label)
    }
    details.append(summary, fields)
    $('editor').append(details)
  }
  $('dirty').hidden = code === state.locale && !drafts.has(code)
}
locale.onchange = showEditor
$('newLanguage').onclick = () => {
  $('newLocale').hidden = !$('newLocale').hidden
  if (!$('newLocale').hidden) $('code').focus()
}
$('newLocale').onsubmit = (event) => {
  event.preventDefault()
  const raw = $('code').value.trim().toLowerCase()
  if (!validLocale(raw)) return notice('badLanguage', true)
  const code = Intl.getCanonicalLocales(raw)[0]
  if (Array.from(locale.options).some((option) => option.value === code))
    return notice('badLanguage', true)
  drafts.set(code, { ...original(code) })
  populateLocales(code)
  showEditor()
  $('code').value = ''
  $('newLocale').hidden = true
}
$('reset').onclick = () => {
  drafts.set(locale.value, { ...original(locale.value) })
  showEditor()
}
$('publish').onclick = async () => {
  const code = locale.value,
    words = {}
  for (const area of $('editor').querySelectorAll('textarea')) {
    const value = area.value.trim()
    if (!value) {
      area.closest('details').open = true
      area.focus()
      return notice('missing', true)
    }
    if (value !== original(code)[area.name]) words[area.name] = value
  }
  if (await post('language', { locale: code, words }, $('publish'), 'saved')) {
    drafts.delete(code)
    $('dirty').hidden = true
  }
}
connect((previous) => {
  if (!previous) setInterval(refresh, 200)
  lastSecond = undefined
  refresh()
  $('zone').textContent = state.location.zone
  $('place').textContent = t('pin')
  input.placeholder = t('citySearch')
  if (previous && previous.arrival !== state.arrival) notice('timerSet')
  if (previous && previous.location.id !== state.location.id) notice('savedCity')
  const languageChanged =
    previous?.locale !== state.locale ||
    JSON.stringify(previous?.translations) !== JSON.stringify(state.translations)
  if (languageChanged || JSON.stringify(previous?.sounds) !== JSON.stringify(state.sounds))
    soundControls()
  if (languageChanged) {
    populateLocales(state.locale)
    showEditor()
  }
})
