# Espurna · Google Play listing

Catalan is the default listing language. Each section gives the title, short description and full description in order.

## Català

Espurna: Comptador de vides

Compteu vides, dany de comandant i verí a MTG per a 2–6 jugadors.

Espurna és un comptador de vides per a Magic: The Gathering (MTG). Amb un mòbil o una tauleta al mig de la taula, cada jugador veu les seves vides del dret. Trieu els colors i tireu els daus per decidir qui comença.

Jugueu a Commander un contra un o en grups de fins a 6 jugadors. Comenceu amb 40 vides o trieu-ne una altra quantitat. Espurna recorda les vides inicials per a cada nombre de jugadors.

Toqueu el mapa de qui rep el dany i indiqueu quin comandant l’ha fet. Espurna resta les vides automàticament i marca en vermell qui ha rebut 21 punts de dany d’un mateix comandant. Feu lliscar el dit des de les vides cap al centre per ajustar els comptadors de verí i l’impost de cada comandant.

Per jugar a dos sense comandants, desactiveu Commander i trieu una partida única o un enfrontament al millor de tres. Anoteu les victòries i els empats sense perdre de vista el marcador.

Toqueu + o − per sumar o restar una vida, o manteniu el botó premut per canviar-ne deu. Per repassar els últims canvis, toqueu l’espurna central i obriu l’historial.

Espurna desa la partida al dispositiu perquè la pugueu reprendre. Jugueu sense connexió, sense comptes ni anuncis, en català, castellà o anglès.

Espurna és una aplicació independent i no oficial. No està afiliada, patrocinada ni avalada per Wizards of the Coast. Magic: The Gathering és una marca de Wizards of the Coast LLC.

## English (United States)

Espurna: Life Counter

Track life, commander damage and poison for 2–6 MTG players on one device.

Espurna is a life counter for Magic: The Gathering (MTG). Set one phone or tablet in the middle of the table and everyone sees their life total right side up. Pick your colors and roll the dice to see who goes first.

Play Commander head-to-head or with up to 6 players. Start at 40 life or set your own total. Espurna remembers your starting life for each table size.

Tap the defending player’s map and add damage from the attacking commander. Espurna subtracts life automatically and flags 21 damage from a single commander in red. Swipe from your life total toward the center to track poison and commander tax, including separate tax for partners.

For a two-player match without commanders, turn Commander off. Play a single game or a best-of-three match and record wins and draws right on the board.

Tap + or − to change life by one, or hold to change it by ten. To check a recent change, tap the center spark and open History.

Espurna saves your match on the device so you can pick up where you left off. Play offline in English, Catalan or Spanish, with no accounts or ads.

Espurna is an independent, unofficial app. It is not affiliated with, sponsored by or endorsed by Wizards of the Coast. Magic: The Gathering is a trademark of Wizards of the Coast LLC.

## Español (España)

Espurna: Contador de vidas

Contad vidas, daño de comandante y veneno en MTG para 2–6 jugadores.

Espurna es un contador de vidas para Magic: The Gathering (MTG). Con un móvil o una tableta en el centro de la mesa, cada jugador ve sus vidas desde su lado. Elegid los colores y tirad los dados para decidir quién empieza.

Jugad a Commander uno contra uno o en grupos de hasta 6 jugadores. Empezad con 40 vidas o elegid otra cantidad. Espurna recuerda las vidas iniciales para cada número de jugadores.

Tocad el mapa de quien recibe el daño e indicad qué comandante lo ha causado. Espurna resta las vidas automáticamente y marca en rojo a quien recibe 21 puntos de daño de un mismo comandante. Deslizad el dedo desde las vidas hacia el centro para ajustar los contadores de veneno y el impuesto de cada comandante.

Para jugar entre dos sin comandantes, desactivad Commander y elegid una partida única o un encuentro al mejor de tres. Anotad las victorias y los empates sin perder de vista el marcador.

Tocad + o − para sumar o restar una vida, o mantened pulsado el botón para cambiar el total de diez en diez. Para repasar los últimos cambios, tocad la chispa central y abrid el historial.

Espurna guarda la partida en el dispositivo para que podáis retomarla. Jugad sin conexión, sin cuentas ni anuncios, en español, catalán o inglés.

Espurna es una aplicación independiente y no oficial. No está afiliada a Wizards of the Coast ni cuenta con su patrocinio o aval. Magic: The Gathering es una marca de Wizards of the Coast LLC.

## Console checklist

See the [release checklist](../release.md) before submitting.

- Suggested classification is App → Tools. Espurna keeps score during physical games. Confirm category, pricing, countries and intended audience.

Use the shared [icon](icon.png) and select the artwork for each Play listing language. Upload Commander, 1v1, history, match options and setup in numbered order.

| Language | Feature graphic | Phone | 7-inch tablet | 10-inch tablet |
| --- | --- | --- | --- | --- |
| Català | [Graphic](ca/feature.png) | [Phone](ca/phone) | [7-inch](ca/tablet-7) | [10-inch](ca/tablet-10) |
| English | [Graphic](en-US/feature.png) | [Phone](en-US/phone) | [7-inch](en-US/tablet-7) | [10-inch](en-US/tablet-10) |
| Español | [Graphic](es-ES/feature.png) | [Phone](es-ES/phone) | [7-inch](es-ES/tablet-7) | [10-inch](es-ES/tablet-10) |

## Native Android captures

These [Play screenshots](https://support.google.com/googleplay/android-developer/answer/9866151) use the native app on Android 15 emulators with sample match data. The screenshot APK has a separate package ID, uses local debug signing and never writes to match storage. Keep it out of release uploads.

| Folder | Portrait pixels | Density |
| --- | --- | --- |
| `phone` | 1080 × 1920 | 420 dpi |
| `tablet-7` | 1224 × 2176 | 320 dpi |
| `tablet-10` | 1620 × 2880 | 320 dpi |

From a clean checkout with Node 24, JDK 17, Python 3 and the Android SDK, set `ANDROID_HOME` and run the following. The build script temporarily changes the generated Android project and restores it on exit. Run it separately from production builds.

```sh
npm ci
npx expo prebuild --platform android --no-install
bash scripts/build-play-snapshots.sh
```

Start an arm64 emulator for each size. Use the serial from `adb devices` and the matching folder above. Launch the sample match once to dismiss Android’s first full-screen hint before capturing.

```sh
serial=emulator-5554
adb -s "$serial" install -r android/espurna-snapshots.apk
adb -s "$serial" shell am start -n dev.clotet.espurna.snapshots/dev.clotet.espurna.MainActivity --es scene commander
# Dismiss the full-screen hint if shown.
bash scripts/play-screenshots.sh "$serial" phone
```

Repeat for both tablets, inspect all five scenes in each language and run `python3 -B -m unittest discover -s tests -p test_store_assets.py`. Check for notifications, missing labels and unfinished transitions. The separate `node scripts/play-assets.mjs` command uses Playwright Chromium only for the feature graphics.
