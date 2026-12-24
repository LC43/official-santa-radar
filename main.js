import '@fontsource-variable/fredoka'
import '@fontsource-variable/nunito'
import manual from './countdown.json'
import { createIcons, ArrowRight, BookOpen, Snowflake, Sparkles, X } from 'lucide'
import { celebrate } from './celebration.js'

createIcons({ icons: { ArrowRight, BookOpen, Snowflake, Sparkles, X } })
const $ = id => document.getElementById(id)
// Lisbon is on UTC on Christmas Eve, independent of the viewer's time zone.
const scheduled = Date.UTC(2026, 11, 24, 23)
let arrival = manual.arrival || scheduled
const flight = 480
const clockFormat = new Intl.DateTimeFormat('pt-PT', {
  timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
})
function flightTime(secondsBeforeArrival = 0) {
  const time = clockFormat.format(arrival - secondsBeforeArrival * 1000)
  return arrival === scheduled && secondsBeforeArrival % 60 === 0 ? time.slice(0, 5) : time
}
const length = $('route').getTotalLength()
const entries = [
  [480, 'Os duendes ligaram os novos propulsores do trenó!'],
  [360, 'Oh, oh, oh! Vamos depressa demais! Os duendes já adiantaram a hora de chegada.'],
  [240, 'O trenó está a atravessar o Atlântico. Já se veem as luzes de Portugal!'],
  [120, 'Braga à vista! As renas estão a preparar a aterragem.'],
  [30, 'Último impulso! O Pai Natal está a descer sobre Braga.'],
  [0, 'Aterragem em Braga! Feliz Natal!']
]
let lastEvent, replayEnd
const updates = [
  ['O Pai Natal vem a toda a velocidade!', 'Os propulsores do trenó são tão potentes que ele vai chegar mais cedo!'],
  ['Braga à vista!', 'Os propulsores deram tanta velocidade ao trenó que as renas já estão a travar!'],
  ['Preparem-se para a aterragem!', 'Com os propulsores a toda a força, o Pai Natal vai chegar mais cedo!'],
  ['O Pai Natal chegou a Braga!', 'Com os novos propulsores, o trenó chegou mais cedo. Feliz Natal!']
]
const pad = n => String(n).padStart(2, '0')
function tick() {
  const left = Math.max(0, Math.ceil(((replayEnd ?? arrival) - Date.now()) / 1000))
  if (!left) clearInterval(clock)
  const progress = Math.max(0, 1 - left / flight)
  const point = $('route').getPointAtLength(length * progress)
  $('signal').setAttribute('cx', point.x)
  $('signal').setAttribute('cy', point.y)
  $('flown').style.strokeDasharray = `${progress * length} ${length}`
  $('timer').textContent = left ? `${pad(Math.floor(left / 60))}:${pad(left % 60)}` : flightTime()
  const event = entries.findLastIndex(([seconds]) => left <= seconds)
  if (event === lastEvent) return
  lastEvent = event
  $('destinationTime').textContent = flightTime()
  $('entries').innerHTML = entries.slice(0, event + 1).reverse().map(([seconds,text])=>`<li><time>${flightTime(seconds)}</time>${text}</li>`).join('')
  const [title, message] = updates[Math.max(0, event - 2)]
  $('headline').textContent = title
  $('message').textContent = arrival === scheduled ? message.replace('mais cedo', 'uma hora mais cedo') : message
  document.body.classList.toggle('arrived', !left)
  celebrate(!left)
  $('eta').textContent = left ? 'Chegada em' : 'Chegou às'
  $('mode').textContent = !left ? 'Aterragem confirmada' : replayEnd ? 'Repetição' : 'Em direto'
  $('replay').hidden = left > 0 && !replayEnd
  $('replay').textContent = left ? 'Voltar à chegada' : 'Rever o voo · 8 min'
  if (!left) replayEnd = undefined
}
$('replay').onclick = () => {
  replayEnd = replayEnd ? undefined : Date.now() + flight * 1000
  document.querySelector('dialog').close()
  clearInterval(clock)
  clock = startClock()
}
function startClock() {
  tick()
  if (replayEnd || Date.now() < arrival) return setInterval(tick, 250)
}
let clock
clock = startClock()
if (import.meta.hot) {
  import.meta.hot.accept('./countdown.json', update => {
    arrival = update.default.arrival || scheduled
    replayEnd = undefined
    lastEvent = undefined
    document.querySelector('dialog').close()
    clearInterval(clock)
    clock = startClock()
  })
}
$('magic').onclick = () => celebrate(true)
$('log').ariaLabel = 'Diário de voo'
$('log').onclick = () => document.querySelector('dialog').showModal()
$('close').onclick = () => document.querySelector('dialog').close()
const sky = $('sky'), ctx = sky.getContext('2d')
const stars = Array.from({length: 560}, (_,i)=>({x:Math.random(),y:Math.random(),r:i<30? 3+Math.random()*6 : Math.random()*1.8, speed: 0.01+Math.random()*0.035}))
let snow = !matchMedia('(prefers-reduced-motion: reduce)').matches
$('snow').ariaPressed = String(snow)
$('snow').onclick = () => { snow = !snow; $('snow').ariaPressed = String(snow); paint(0) }
function resize() {
  sky.width = innerWidth * devicePixelRatio
  sky.height = innerHeight * devicePixelRatio
  ctx.scale(devicePixelRatio,devicePixelRatio)
  paint(0)
}
function paint(t) {
  ctx.clearRect(0,0,innerWidth,innerHeight)
  stars.forEach(({x,y,r,speed},i)=>{
    const falling = i>380
    if(falling && !snow) return
    const px = x*innerWidth, py = falling ? (y*innerHeight+t*speed)%innerHeight : y*innerHeight
    ctx.globalAlpha = .67 + .31*Math.sin((snow?t*.001:0)+i)
    ctx.fillStyle = i%4 ? '#fffaff' : '#ffdc95'
    ctx.beginPath()
    if(r>2){
      ctx.shadowBlur=14;ctx.shadowColor=ctx.fillStyle
      ctx.moveTo(px,py-r)
      for(const [dx,dy] of [[.72,0],[0,1],[-.72,0],[0,-1]]) ctx.quadraticCurveTo(px,py,px+dx*r,py+dy*r)
    }else ctx.arc(px,py,r,0,Math.PI*2)
    ctx.fill();ctx.shadowBlur=0
  })
}
window.onresize=resize
resize()
setInterval(()=>{if(snow)paint(performance.now())},50)
