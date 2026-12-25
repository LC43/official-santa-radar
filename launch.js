import { renameSync, writeFileSync, readFileSync, existsSync } from 'node:fs'

const seconds = Number(process.argv[2] ?? 30)
if (!Number.isSafeInteger(seconds) || seconds < 1 || seconds > 86400) {
  throw new RangeError('Escolhe entre 1 e 86400 segundos de voo.')
}
const settings = new URL('./.santa/settings.json', import.meta.url)
const { location, locale } = existsSync(settings)
  ? JSON.parse(readFileSync(settings, 'utf8'))
  : { location: { name: 'Braga', zone: 'Europe/Lisbon' }, locale: 'pt-PT' }
const timer = new URL('./countdown.json', import.meta.url)
const temporary = new URL(`./.launch-${process.pid}.tmp`, import.meta.url)
const arrival = Date.now() + seconds * 1000
writeFileSync(temporary, JSON.stringify({ arrival, seconds }) + '\n')
renameSync(temporary, timer)
const time = new Date(arrival).toLocaleTimeString(locale, { timeZone: location.zone, hourCycle: 'h23' })
console.log(`${location.name} · ${time} (+${seconds}s)`)
