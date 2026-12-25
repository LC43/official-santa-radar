import { createIcons, ArrowRight, BookOpen, Snowflake, Sparkles, Volume2, VolumeX, X } from 'lucide'
import { $, connect, state, t, now, localTime, duration } from './flight.js'
import { celebrate } from './celebration.js'
import { centerGlobe } from './earth.js'
import { configureSound, playEffect } from './effects.js'

createIcons({ icons: { ArrowRight, BookOpen, Snowflake, Sparkles, Volume2, VolumeX, X } })
const log = document.querySelector('dialog')
const length = $('route').getTotalLength()
const entries = ['flightStart', 'flightSpeed', 'flightLights', 'flightNear', 'flightBoost', 'flightEnd']
const chapters = ['flying', 'flying', 'flying', 'nearing', 'landing', 'arrived']
let replayEnd, clock, lastSecond, lastChapter, soundCue

function tick() {
  const { arrival, seconds } = state
  const left = Math.max(0, Math.ceil(((replayEnd ?? arrival) - now()) / 1000))
  if (lastSecond === left) return
  lastSecond = left
  const progress = Math.max(0, 1 - left / seconds)
  const point = $('route').getPointAtLength(length * progress)
  $('signal').setAttribute('cx', point.x)
  $('signal').setAttribute('cy', point.y)
  $('flown').style.strokeDasharray = `${progress * length} ${length}`
  $('timer').textContent = left ? duration(left) : localTime(arrival)
  const cue = !left ? 'arrival' : left <= 30 ? 'countdown' : null
  if (cue !== soundCue) {
    soundCue = cue
    playEffect(cue)
  }
  const offsets = [
    seconds,
    seconds * 0.75,
    seconds * 0.5,
    seconds * 0.25,
    Math.min(30, seconds * 0.125),
    0,
  ]
  const chapter = Math.max(
    0,
    offsets.findLastIndex((limit) => left <= limit),
  )
  if (chapter === lastChapter) return
  lastChapter = chapter
  const title = chapters[chapter]
  $('headline').textContent = t(title)
  $('message').textContent = t(state.scheduled && title === 'flying' ? 'earlyText' : title + 'Text')
  $('entries').replaceChildren()
  for (let index = chapter; index >= 0; index--) {
    const row = document.createElement('li')
    const time = document.createElement('time')
    time.textContent = localTime(arrival - offsets[index] * 1000)
    row.append(time, t(entries[index]))
    $('entries').append(row)
  }
  const landed = !left
  if (document.body.classList.contains('arrived') !== landed) {
    document.body.classList.toggle('arrived', landed)
    celebrate(landed)
  }
  $('destinationTime').textContent = localTime(arrival)
  $('eta').textContent = t(landed ? 'landedAt' : 'remaining')
  $('mode').textContent = t(landed ? 'confirmed' : replayEnd ? 'replayMode' : 'live')
  $('replay').hidden = !landed && !replayEnd
  $('replay').textContent = t(landed ? 'replay' : 'returnToLanding')
  if (landed) {
    replayEnd = undefined
    clearInterval(clock)
  }
}
function startClock() {
  clearInterval(clock)
  lastSecond = lastChapter = undefined
  clock = setInterval(tick, 200)
  tick()
}
connect((previous) => {
  if (previous?.arrival !== state.arrival) {
    replayEnd = soundCue = undefined
    log.close()
  }
  if (previous?.location.lat !== state.location.lat || previous.location.lon !== state.location.lon)
    centerGlobe(state.location)
  $('santa').alt = t('sleighAlt')
  configureSound(previous)
  startClock()
})
$('replay').onclick = () => {
  replayEnd = replayEnd ? undefined : now() + state.seconds * 1000
  log.close()
  startClock()
}
$('magic').onclick = () => {
  celebrate(true)
  playEffect('arrival')
}
$('log').onclick = () => log.showModal()
$('close').onclick = () => log.close()
const sky = $('sky'),
  ctx = sky.getContext('2d')
const stars = Array.from({ length: 560 }, (_, i) => ({
  x: Math.random(),
  y: Math.random(),
  r: i < 30 ? 3 + Math.random() * 6 : Math.random() * 1.8,
  speed: 0.01 + Math.random() * 0.035,
}))
let snow = !matchMedia('(prefers-reduced-motion: reduce)').matches
$('snow').ariaPressed = String(snow)
$('snow').onclick = () => {
  snow = !snow
  $('snow').ariaPressed = String(snow)
  paint(0)
}
function resize() {
  sky.width = innerWidth * devicePixelRatio
  sky.height = innerHeight * devicePixelRatio
  ctx.scale(devicePixelRatio, devicePixelRatio)
  paint(0)
}
function paint(t) {
  ctx.clearRect(0, 0, innerWidth, innerHeight)
  stars.forEach(({ x, y, r, speed }, i) => {
    const falling = i > 380
    if (falling && !snow) return
    const px = x * innerWidth,
      py = falling ? (y * innerHeight + t * speed) % innerHeight : y * innerHeight
    ctx.globalAlpha = 0.67 + 0.31 * Math.sin((snow ? t * 0.001 : 0) + i)
    ctx.fillStyle = i % 4 ? '#fffaff' : '#ffdc95'
    ctx.beginPath()
    if (r > 2) {
      ctx.shadowBlur = 14
      ctx.shadowColor = ctx.fillStyle
      ctx.moveTo(px, py - r)
      for (const [dx, dy] of [
        [0.72, 0],
        [0, 1],
        [-0.72, 0],
        [0, -1],
      ])
        ctx.quadraticCurveTo(px, py, px + dx * r, py + dy * r)
    } else ctx.arc(px, py, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
  })
}
window.onresize = resize
resize()
setInterval(() => {
  if (snow) paint(performance.now())
}, 50)
