import { $ } from './flight.js'

// Inverse orthographic projection. Repaint only on destination changes.
let atlas
function texture() {
  const image = new Image()
  image.src = '/art/world.webp'
  return image.decode().then(() => {
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image, 0, 0)
    return ctx.getImageData(0, 0, image.width, image.height)
  })
}

export async function centerGlobe({ lat, lon }) {
  const canvas = $('earth')
  // The original art is already centered on Braga.
  canvas.hidden = Math.abs(lat - 41.54545) < 0.01 && Math.abs(lon + 8.42651) < 0.01
  if (canvas.hidden) return
  atlas ??= texture()
  const source = await atlas
  const size = 1200
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  const result = ctx.createImageData(size, size)
  const rad = Math.PI / 180
  // Keep the destination directly under the pin at (478,513) on the 1000-unit globe.
  const lat0 = lat * rad + Math.asin(0.026)
  const lon0 = lon * rad + Math.asin(0.044 / Math.max(0.1, Math.cos(lat * rad)))
  const sin = Math.sin(lat0),
    cos = Math.cos(lat0)
  for (let row = 0; row < size; row++) {
    const y = 1 - (2 * (row + 0.5)) / size
    for (let col = 0; col < size; col++) {
      const x = (2 * (col + 0.5)) / size - 1
      const z2 = 1 - x * x - y * y
      if (z2 < 0) continue
      const z = Math.sqrt(z2)
      const lambda = lon0 + Math.atan2(x, z * cos - y * sin)
      const phi = Math.asin(y * cos + z * sin)
      const sx = Math.floor((lambda / (2 * Math.PI) + 1.5) * source.width) % source.width
      const sy = Math.min(source.height - 1, Math.floor((0.5 - phi / Math.PI) * source.height))
      const input = (sy * source.width + sx) * 4
      const out = (row * size + col) * 4
      const light = z * 0.58 + y * 0.46 - x * 0.19 - 0.18
      const rim = Math.exp(-z * 5) * 158
      result.data[out] = source.data[input] + light * 40 + rim
      result.data[out + 1] = source.data[input + 1] + light * 65 + rim
      result.data[out + 2] = source.data[input + 2] + light * 35 + rim
      result.data[out + 3] = 255
    }
  }
  ctx.putImageData(result, 0, 0)
}
