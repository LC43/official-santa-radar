// The same keys drive both screens and the parent's translation editor.
export const groups = {
  trackerGroup: {
    pageTitle: ['Radar Oficial do Pai Natal™ · {city}', 'Official Santa Tracker™ · {city}'],
    brand: ['Radar do', 'Santa'],
    brandAccent: ['Pai Natal', 'Tracker'],
    trademark: ['™', '™'],
    official: ['Oficial', 'Official'],
    diary: ['Diário de voo', 'Flight log'],
    snow: ['Neve', 'Snow'],
    sound: ['Efeitos sonoros', 'Sound effects'],
    sleighAlt: [
      'O Pai Natal no trenó a jato com a sua rena',
      'Santa in his rocket sleigh with his reindeer',
    ],
    pin: ['{city}, {country}', '{city}, {country}'],
    live: ['Em direto', 'Live'],
    replayMode: ['Repetição', 'Replay'],
    confirmed: ['Aterragem confirmada', 'Landing confirmed'],
    remaining: ['Chegada em', 'Arriving in'],
    landedAt: ['Chegou às', 'Arrived at'],
    oldTime: ['00:00', '00:00'],
    magic: ['Mais magia', 'More magic'],
    close: ['Fechar', 'Close'],
    destination: ['Destino: {city}, {country}', 'Destination: {city}, {country}'],
    replay: ['Rever o voo · {duration}', 'Replay flight · {duration}'],
    returnToLanding: ['Voltar à chegada', 'Back to landing'],
    footer: ['Hora local de {city} · Polo Norte™', '{city} local time · North Pole™'],
    disconnected: ['A restabelecer ligação…', 'Reconnecting…'],
  },
  storyGroup: {
    flying: ['O Pai Natal vem a toda a velocidade!', 'Santa is flying at top speed!'],
    flyingText: [
      'Os propulsores do trenó são tão potentes que ele vai chegar mais cedo!',
      'The sleigh boosters are so powerful that Santa will be early!',
    ],
    earlyText: [
      'Os propulsores são tão potentes que o Pai Natal vai chegar uma hora mais cedo!',
      'The boosters are so powerful that Santa will be an hour early!',
    ],
    nearing: ['{city} à vista!', '{city} in sight!'],
    nearingText: [
      'Os propulsores deram tanta velocidade ao trenó que as renas já estão a travar!',
      'The sleigh is so fast that the reindeer are already hitting the brakes!',
    ],
    landing: ['Preparem-se para a aterragem!', 'Get ready for landing!'],
    landingText: [
      'Com os propulsores a toda a força, o Pai Natal vai chegar mais cedo!',
      'With the boosters at full power, Santa is arriving early!',
    ],
    arrived: ['O Pai Natal chegou a {city}!', 'Santa has arrived in {city}!'],
    arrivedText: [
      'Com os novos propulsores, o trenó chegou mais cedo. Feliz Natal!',
      'The new boosters brought Santa here early. Merry Christmas!',
    ],
    flightStart: [
      'Os duendes ligaram os novos propulsores do trenó!',
      'The elves switched on the new sleigh boosters!',
    ],
    flightSpeed: [
      'Oh, oh, oh! Vamos depressa demais! A chegada foi antecipada para as {arrival}.',
      'Ho, ho, ho! We’re going too fast! New arrival time: {arrival}.',
    ],
    flightLights: [
      'O trenó está por cima das nuvens. Já se veem as luzes de {city}!',
      'The sleigh is above the clouds. The lights of {city} are shining below!',
    ],
    flightNear: [
      '{city} à vista! As renas estão a preparar a aterragem.',
      '{city} in sight! The reindeer are preparing to land.',
    ],
    flightBoost: [
      'Último impulso! O Pai Natal está a descer sobre {city}.',
      'One last boost! Santa is descending over {city}.',
    ],
    flightEnd: ['Aterragem em {city}! Feliz Natal!', 'Landed in {city}! Merry Christmas!'],
  },
  controlsGroup: {
    parentTitle: ['Painel dos pais', 'Parent dashboard'],
    openTracker: ['Abrir radar', 'Open tracker'],
    intro: [
      'Controla a viagem do Pai Natal sem interromper a magia.',
      'Manage Santa’s flight without interrupting the magic.',
    ],
    countdown: ['Contagem decrescente', 'Countdown'],
    launch5: ['5 minutos', '5 minutes'],
    launch30: ['30 segundos', '30 seconds'],
    custom: ['Tempo personalizado', 'Custom countdown'],
    minutes: ['Minutos', 'Minutes'],
    seconds: ['Segundos', 'Seconds'],
    start: ['Iniciar', 'Start'],
    timerHint: [
      'Ao iniciar, substituis a contagem em todos os radares abertos.',
      'Starting a timer replaces the countdown on every open tracker.',
    ],
    badTime: [
      'Escolhe uma duração entre 1 segundo e 24 horas.',
      'Enter a duration between 1 second and 24 hours.',
    ],
    timerSet: ['Contagem iniciada. Chegada às {arrival}.', 'Countdown started. Arrival at {arrival}.'],
    arrivalAt: ['Chegada às {arrival}', 'Arriving at {arrival}'],
    cityTitle: ['Destino do trenó', 'Sleigh destination'],
    citySearch: ['Procurar cidade', 'Search for a city'],
    cityHint: [
      'Escreve o nome da cidade e escolhe uma sugestão.',
      'Type a city name and choose a suggestion.',
    ],
    searching: ['A procurar…', 'Searching…'],
    noCities: ['Não encontrámos essa cidade. Tenta outro nome.', 'No cities found. Try another name.'],
    savedCity: ['Próxima paragem: {city}!', 'Next stop: {city}!'],
    geography: ['Cidades: GeoNames', 'Cities: GeoNames'],
    audioHint: [
      'Carrega efeitos MP3, WAV ou OGG até 4 MB. Para os ouvir, liga o som no radar.',
      'Upload MP3, WAV or OGG effects up to 4 MB. Turn on sound on the tracker to hear them.',
    ],
    onCountdown: ['Últimos 30 segundos', 'Final 30 seconds'],
    onArrival: ['Aterragem', 'Landing'],
    upload: ['Carregar', 'Upload'],
    replace: ['Substituir', 'Replace'],
    remove: ['Remover', 'Remove'],
    listen: ['Ouvir', 'Listen'],
    savedSound: ['Efeitos atualizados.', 'Sound effects updated.'],
    audioError: [
      'Não foi possível reproduzir o ficheiro. Escolhe outro efeito até 4 MB.',
      'Could not play this file. Choose another effect up to 4 MB.',
    ],
    saveError: ['Não foi possível guardar. Tenta de novo.', 'Could not save. Please try again.'],
  },
  languageGroup: {
    trackerGroup: ['Radar e botões', 'Tracker and buttons'],
    storyGroup: ['História e diário', 'Story and flight log'],
    controlsGroup: ['Controlos dos pais', 'Parent controls'],
    languageGroup: ['Editor de idiomas', 'Language editor'],
    languages: ['Idioma e textos', 'Language and wording'],
    activeLanguage: ['Idioma no radar', 'Tracker language'],
    editorHint: [
      'Escolhe um idioma, edita os textos e publica para atualizar os dois ecrãs.',
      'Select a language, edit the text and publish to update both screens.',
    ],
    placeholders: ['Campos automáticos', 'Dynamic fields'],
    addLanguage: ['Adicionar idioma', 'Add language'],
    languageCode: ['Código de idioma (ex.: fr, es, it)', 'Language code (e.g. fr, es, it)'],
    add: ['Adicionar', 'Add'],
    badLanguage: ['Escolhe um código de idioma válido e distinto.', 'Choose a valid new language code.'],
    missing: ['Preenche todos os textos antes de publicar.', 'Fill in every field before publishing.'],
    publish: ['Publicar textos', 'Publish wording'],
    reset: ['Repor originais', 'Reset to defaults'],
    saved: ['Idioma e textos publicados.', 'Language and text published.'],
    unsaved: ['Alterações por publicar', 'Unpublished changes'],
  },
}

const entries = Object.values(groups).flatMap((group) => Object.entries(group))
export const defaults = Object.fromEntries(
  ['pt-PT', 'en'].map((locale, i) => [
    locale,
    Object.fromEntries(entries.map(([key, pair]) => [key, pair[i]])),
  ]),
)
export function validLocale(code) {
  if (typeof code !== 'string' || !/^[a-z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(code)) return false
  try {
    return Intl.DateTimeFormat.supportedLocalesOf(code).length === 1
  } catch {
    return false
  }
}
export function original(locale) {
  return locale.startsWith('pt') ? defaults['pt-PT'] : defaults.en
}
