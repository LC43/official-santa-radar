const colors = ['#ff5ca7', '#ffe26b', '#ff9475', '#65ffda', '#ffffff', '#b694ff', '#7bdfff']
const tau = Math.PI * 2
const random = Math.random
const surprise = ['gift', 'wish', 'aqua', 'candy', 'violet', 'heart', 'peppermint', 'wish'].map(
  (name) => {
    const image = new Image()
    image.src = `/art/${name}.webp`
    return image
  },
)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const canvas = document.getElementById('celebration')
const pen = canvas.getContext('2d')
let frame, width, height, scale, start, lastPaint
let ornaments, confetti

function layout() {
  width = innerWidth
  height = innerHeight
  scale = Math.min(devicePixelRatio, 1.5)
  canvas.width = width * scale
  canvas.height = height * scale
}

// Stagger the lanes so even the first frame has presents all the way down the sky.
function shower() {
  const count = width < 700 ? 12 : 22
  ornaments = Array.from({ length: count }, (_, i) => ({
    image: surprise[i % surprise.length],
    x: (i + 0.5) / count,
    phase: (i * 0.618 + random() * 0.14) % 1,
    size: (0.56 + random() * 0.64) * Math.min(96, width * 0.079 + 22),
    duration: 6 + random() * 6,
    twist: (random() - 0.5) * 2.8,
    gift: i % 2 === 0,
  }))
  confetti = Array.from({ length: count * 12 }, (_, i) => ({
    color: colors[i % colors.length],
    side: i % 2 ? -1 : 1,
    reach: random() * 0.64,
    lift: 0.45 + random() * 0.8,
    spin: random() * tau,
    size: 4 + random() * 5,
    delay: random() * 0.5,
  }))
}

function drawOrnaments(time) {
  for (const item of ornaments) {
    if (!item.image.naturalWidth) continue
    const progress = (time / item.duration + item.phase) % 1
    const y = (item.gift ? progress : 1 - progress) * (height + 200) - 100
    const x = item.x * width + Math.sin(progress * tau + item.twist) * width * 0.055
    const angle = Math.sin(progress * tau * 1.5) * 0.36 + item.twist * (progress - 0.5)
    const c = Math.cos(angle) * scale,
      s = Math.sin(angle) * scale
    pen.setTransform(c, s, -s, c, x * scale, y * scale)
    pen.drawImage(item.image, -item.size / 2, -item.size / 2, item.size, item.size)
  }
}

function drawConfetti(time) {
  for (const piece of confetti) {
    const t = time - piece.delay
    if (t < 0) continue
    const angle = piece.spin + 4 * t
    const wave = Math.sin(angle)
    let x, y
    if (t < 3.6) {
      // Two cannons send a shower up from the bottom corners.
      x = width * (0.5 + piece.side * (0.48 - piece.reach * (1 - Math.exp(-1.7 * t))))
      y = height * (0.9 - piece.lift * t * (1.8 - 0.78 * t))
    } else {
      if (piece.reach > 0.21) continue
      x = (piece.spin / tau) * width
      y = (((t - 3.6) / (4 + piece.lift * 3) + piece.delay * 2) % 1) * (height + 40) - 20
    }
    if (y < -20 || y > height + 20) continue
    const s = wave * scale,
      c = Math.cos(angle) * scale
    pen.setTransform(c, s, -s, c, (x + wave * 20) * scale, y * scale)
    pen.fillStyle = piece.color
    const w = piece.size * (0.18 + 0.82 * Math.abs(Math.sin(angle * 1.6)))
    pen.fillRect(-w / 2, -piece.size, w, piece.size * 1.8)
  }
}

function firework(time, side) {
  const round = Math.floor(time / 2.6)
  const age = time / 2.6 - round
  if (age > 0.72) return
  const x = width * (0.5 + side * (0.31 + 0.06 * Math.sin(round * 4)))
  const y = height * (0.35 + 0.14 * Math.cos(round * 3 + side))
  const radius = Math.min(width * 0.17, height * 0.19) * (1 - (1 - age) ** 5)
  const color = colors[(round + (side > 0 ? 1 : 3)) % colors.length]
  pen.setTransform(scale, 0, 0, scale, x, y)
  pen.globalAlpha = 1 - (age / 0.72) ** 2
  pen.lineCap = 'round'
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * tau + round
    const r = radius * (i % 2 ? 0.7 : 1)
    const dx = r * Math.cos(angle),
      dy = r * Math.sin(angle)
    const tail = 0.7 + age * 0.4
    pen.strokeStyle = i % 3 ? color : '#fff9e1'
    pen.lineWidth = i % 2 ? 2 : 3
    pen.beginPath()
    pen.moveTo(dx * tail, dy * tail + age ** 2 * 58)
    pen.lineTo(dx, dy + age ** 2 * 62)
    pen.stroke()
    pen.fillStyle = '#ffffea'
    pen.fillRect(dx - 1.6, dy + age ** 2 * 62 - 1.6, 3.2, 3.2)
  }
  pen.globalAlpha = 1
}

function animate(now) {
  if (!reduced.matches) frame = requestAnimationFrame(animate)
  if (now - lastPaint < 1000 / 40) return
  lastPaint = now
  const time = reduced.matches ? 0.85 : (now - start) / 1000
  pen.resetTransform()
  pen.clearRect(0, 0, canvas.width, canvas.height)
  firework(time + 0.1, 1)
  firework(time + 1.25, -1)
  drawConfetti(time)
  drawOrnaments(time)
}

export function celebrate(active) {
  cancelAnimationFrame(frame)
  canvas.hidden = !active
  if (!active) return
  layout()
  shower()
  start = performance.now()
  lastPaint = -Infinity
  animate(start)
}

function redraw() {
  if (!canvas.hidden) celebrate(true)
}
window.addEventListener('resize', redraw)
reduced.addEventListener('change', redraw)
for (const image of surprise) {
  image.onload = () => {
    if (!canvas.hidden && reduced.matches) {
      lastPaint = -Infinity
      animate(performance.now())
    }
  }
}
