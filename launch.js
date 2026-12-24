import { writeFileSync } from 'node:fs'

const seconds = Number(process.argv[2] ?? 30)
if (!Number.isSafeInteger(seconds) || seconds < 1 || seconds > 480) {
  throw new RangeError('Escolhe entre 1 e 480 segundos de voo.')
}
const arrival = Date.now() + seconds * 1000
writeFileSync(new URL('./countdown.json', import.meta.url), JSON.stringify({ arrival }) + '\n')
const time = new Date(arrival).toLocaleTimeString('pt-PT', { timeZone: 'Europe/Lisbon' })
console.log(`Braga: chegada às ${time} (daqui a ${seconds === 300 ? '5 minutos' : `${seconds} segundos`}).`)
