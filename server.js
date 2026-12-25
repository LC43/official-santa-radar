import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  watchFile,
  unwatchFile,
  renameSync,
  rmSync,
} from 'node:fs'
import { resolve } from 'node:path'
import { createRequire } from 'node:module'
import { defaults, validLocale } from './words.js'

const require = createRequire(import.meta.url)
const data = resolve('.santa')
const settingsPath = resolve(data, 'settings.json')
const timerPath = resolve('countdown.json')
const initial = {
  locale: 'pt-PT',
  translations: {},
  sounds: {},
  location: { name: 'Braga', country: 'PT', lat: 41.54545, lon: -8.42651, zone: 'Europe/Lisbon' },
}

const simplify = (value) => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim()
const aliases = {
  lisboa: 'lisbon',
  lisbonne: 'lisbon',
  londres: 'london',
  porto: 'porto',
  oporto: 'porto',
  'nova iorque': 'new york city',
  nyc: 'new york city',
  toquio: 'tokyo',
  roma: 'rome',
  madrid: 'madrid',
  munique: 'munich',
  berlim: 'berlin',
  paris: 'paris',
}
let cities
function cityData() {
  if (!cities) {
    cities = require('all-the-cities')
    for (const city of cities) city.search = simplify(city.name)
    cities.sort((a, b) => b.population - a.population)
  }
  return cities
}
function location(city) {
  const [lon, lat] = city.loc.coordinates
  const zone = require('@photostructure/tz-lookup')(lat, lon)
  return {
    id: city.cityId,
    name: city.name,
    country: city.country,
    region: city.adminCode,
    lon,
    lat,
    zone,
  }
}
function findCities(query) {
  const prefix = simplify(query.split(',')[0])
  if (prefix.length < 2 || prefix.length > 100) return []
  const terms = [
    prefix,
    ...Object.keys(aliases)
      .filter((k) => k.startsWith(prefix))
      .map((k) => aliases[k]),
  ]
  const found = []
  for (const city of cityData()) {
    if (terms.some((term) => city.search.startsWith(term))) found.push(city)
  }
  const exact = (city) => terms.includes(city.search)
  return found
    .sort((a, b) => Number(exact(b)) - Number(exact(a)))
    .slice(0, 9)
    .map(location)
}

function readJSON(file, fallback) {
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fallback
}
function save(file, contents) {
  writeFileSync(`${file}.tmp`, contents)
  renameSync(`${file}.tmp`, file)
}
const audioTypes = { 'audio/mpeg': 'mp3', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/x-wav': 'wav' }
function validAudio(type, buffer) {
  const start = buffer.toString('ascii', 0, 4)
  switch (audioTypes[type]) {
    case 'mp3':
      return start.startsWith('ID3') || (buffer[0] === 255 && (buffer[1] & 224) === 224)
    case 'ogg':
      return start === 'OggS'
    case 'wav':
      return start === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WAVE'
    default:
      return false
  }
}
const clipPath = (name) => resolve(data, name + '.audio')
const isSound = (path) => ['/api/sound/countdown', '/api/sound/arrival'].includes(path)

export function flightServer(middlewares) {
  const listeners = new Set()
  let preferences = readJSON(settingsPath, initial)
  let timer = readJSON(timerPath, { arrival: 0 })
  function snapshot() {
    return { ...preferences, ...timer, now: Date.now() }
  }
  function send() {
    const message = `data: ${JSON.stringify(snapshot())}\n\n`
    for (const res of listeners) res.write(message)
  }
  function readTimer() {
    const next = readJSON(timerPath, { arrival: 0 })
    if (next.arrival !== timer.arrival) {
      timer = next
      send()
    }
  }
  watchFile(timerPath, { interval: 200 }, readTimer)
  const heartbeat = setInterval(() => {
    for (const res of listeners) res.write(': ping\n\n')
  }, 20000)

  middlewares.use(async (req, res, next) => {
    const url = new URL(req.url, 'http://localhost')
    const path = url.pathname
    if (path === '/dash') req.url = '/dash/index.html' + url.search
    if (!path.startsWith('/api/')) return next()
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    function reply(value, status = 200) {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(value))
    }
    const invalid = () => reply(null, 400)
    const clip = path.split('/').at(-1)
    try {
      if (req.method === 'GET') {
        if (path === '/api/flight') {
          res.writeHead(200, { 'Content-Type': 'text/event-stream', 'X-Accel-Buffering': 'no' })
          res.write(`data: ${JSON.stringify(snapshot())}\n\n`)
          listeners.add(res)
          res.once('close', () => listeners.delete(res))
          return
        }
        if (path === '/api/cities') return reply(findCities(url.searchParams.get('q') || ''))
        if (isSound(path) && preferences.sounds[clip]) {
          res.setHeader('Content-Type', preferences.sounds[clip].type)
          createReadStream(clipPath(clip))
            .on('error', () => res.destroy())
            .pipe(res)
          return
        }
        return reply(null, 404)
      }
      if (
        req.method !== 'POST' ||
        req.headers['x-santa'] !== 'dashboard' ||
        (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)
      )
        return reply(null, 403)
      const limit = isSound(path) ? 4 * 1024 * 1024 : 256 * 1024
      const parts = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > limit) return reply(null, 413)
        parts.push(chunk)
      }
      const bytes = Buffer.concat(parts)
      let payload
      if (!isSound(path)) {
        try {
          payload = JSON.parse(bytes.toString())
        } catch {
          return invalid()
        }
        if (!payload || typeof payload !== 'object') return invalid()
      }
      const updated = { ...preferences }
      if (path === '/api/timer') {
        const { seconds } = payload
        if (!Number.isInteger(seconds) || seconds < 1 || seconds > 86400) return invalid()
        const value = { arrival: Date.now() + seconds * 1000, seconds }
        save(timerPath, JSON.stringify(value) + '\n')
        timer = value
      } else {
        mkdirSync(data, { recursive: true })
        if (path === '/api/location') {
          const city = cityData().find((city) => city.cityId === payload.id)
          if (!city) return invalid()
          updated.location = location(city)
        } else if (path === '/api/language') {
          const { locale, words } = payload
          if (!validLocale(locale) || !words || typeof words !== 'object') return invalid()
          for (const [key, text] of Object.entries(words)) {
            if (
              !Object.hasOwn(defaults.en, key) ||
              typeof text !== 'string' ||
              !text.trim() ||
              text.length > 500
            )
              return invalid()
          }
          updated.locale = locale
          updated.translations = { ...preferences.translations, [locale]: words }
        } else if (isSound(path)) {
          const type = req.headers['content-type']
          updated.sounds = { ...preferences.sounds }
          if (size === 0) {
            rmSync(clipPath(clip), { force: true })
            delete updated.sounds[clip]
          } else {
            if (!validAudio(type, bytes)) return invalid()
            save(clipPath(clip), bytes)
            updated.sounds[clip] = { type, version: Date.now() }
          }
        } else return reply(null, 404)
        save(settingsPath, JSON.stringify(updated))
        preferences = updated
      }
      send()
      reply(snapshot())
    } catch (error) {
      next(error)
    }
  })
  return () => {
    clearInterval(heartbeat)
    unwatchFile(timerPath, readTimer)
    for (const res of listeners) res.end()
  }
}
