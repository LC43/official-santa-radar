import { $, state, t } from './flight.js'

// Only decode and play effects supplied on the parent dashboard.
let context, playing
const clips = new Map()
const button = $('speaker')
function stop() {
  playing?.stop()
  playing = undefined
}
function mute() {
  button.ariaPressed = 'false'
  stop()
}
export async function playEffect(name) {
  stop()
  if (button.ariaPressed !== 'true' || !state.sounds[name]) return
  const url = `/api/sound/${name}?v=${state.sounds[name].version}`
  try {
    if (!clips.has(url))
      clips.set(
        url,
        fetch(url)
          .then((response) => response.arrayBuffer())
          .then((bytes) => context.decodeAudioData(bytes)),
      )
    const file = await clips.get(url)
    if (button.ariaPressed !== 'true' || !clips.has(url)) return
    stop()
    playing = context.createBufferSource()
    playing.buffer = file
    playing.connect(context.destination)
    playing.start()
  } catch {
    clips.delete(url)
    mute()
    $('offline').textContent = t('audioError')
    $('offline').hidden = false
  }
}
export function configureSound(previous) {
  if (JSON.stringify(previous?.sounds) === JSON.stringify(state.sounds)) return
  clips.clear()
  button.hidden = !Object.keys(state.sounds).length
  if (button.hidden) mute()
}
button.onclick = async () => {
  if (button.ariaPressed === 'true') return mute()
  context ??= new AudioContext()
  await context.resume()
  button.ariaPressed = 'true'
  $('offline').hidden = true
  const current = document.body.classList.contains('arrived') ? 'arrival' : 'countdown'
  if (current === 'arrival' || state.arrival - state.now <= 30000) playEffect(current)
}
