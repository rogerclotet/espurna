# Espurna for iPhone and iPad

Use the numbered PNGs in each language folder. Lead with Commander, then 1v1, history, match options and setup.

| Localization | Large iPhone · 1320 × 2868 | Medium iPhone · 1206 × 2622 | 13-inch iPad · 2064 × 2752 |
| --- | --- | --- | --- |
| Català | [Large](ca/iphone) | [Medium](ca/iphone-medium) | [iPad](ca/ipad) |
| English (US) | [Large](en-US/iphone) | [Medium](en-US/iphone-medium) | [iPad](en-US/ipad) |
| Español (España) | [Large](es-ES/iphone) | [Medium](es-ES/iphone-medium) | [iPad](es-ES/ipad) |

The build includes the [1024 × 1024 icon](../../assets/icon.png). Check name availability, [support URL](https://rogerclotet.github.io/espurna/support.html), copyright, category (suggested Utilities), territories and [privacy policy](https://rogerclotet.github.io/espurna/privacy.html) before submitting. Confirm export compliance against the shipping binary.

## Català

**Nom** Espurna: Comptador de vides

**Subtítol** MTG: Commander i 1v1

**Paraules clau** cartes,partida,verí,dany,historial,marcador,taula,comandant

Espurna és un comptador de vides per a Magic: The Gathering (MTG). Amb un mòbil o una tauleta al mig de la taula, cada jugador veu les seves vides del dret. Trieu els colors i tireu els daus per decidir qui comença.

Jugueu a Commander un contra un o en grups de fins a 6 jugadors. Comenceu amb 40 vides o trieu-ne una altra quantitat. Espurna recorda les vides inicials per a cada nombre de jugadors.

Toqueu el mapa de qui rep el dany i indiqueu quin comandant l’ha fet. Espurna resta les vides automàticament i marca en vermell qui ha rebut 21 punts de dany d’un mateix comandant. Feu lliscar el dit des de les vides cap al centre per ajustar els comptadors de verí i l’impost de cada comandant.

Per jugar a dos sense comandants, desactiveu Commander i trieu una partida única o un enfrontament al millor de tres. Anoteu les victòries i els empats sense perdre de vista el marcador.

Toqueu + o − per sumar o restar una vida, o manteniu el botó premut per canviar-ne deu. Per repassar els últims canvis, toqueu l’espurna central i obriu l’historial.

Espurna desa la partida al dispositiu perquè la pugueu reprendre. Jugueu sense connexió, sense comptes ni anuncis, en català, castellà o anglès.

Espurna és una aplicació independent i no oficial. No està afiliada, patrocinada ni avalada per Wizards of the Coast.

## English (US)

**Name** Espurna: Life Counter

**Subtitle** MTG: Commander and 1v1

**Keywords** cards,tabletop,score,tracker,poison,damage,history,match,tax,multiplayer

Espurna is a life counter for Magic: The Gathering (MTG). Set one phone or tablet in the middle of the table and everyone sees their life total right side up. Pick your colors and roll the dice to see who goes first.

Play Commander head-to-head or with up to 6 players. Start at 40 life or set your own total. Espurna remembers your starting life for each table size.

Tap the defending player’s map and add damage from the attacking commander. Espurna subtracts life automatically and flags 21 damage from a single commander in red. Swipe from your life total toward the center to track poison and commander tax, including separate tax for partners.

For a two-player match without commanders, turn Commander off. Play a single game or a best-of-three match and record wins and draws right on the board.

Tap + or − to change life by one, or hold to change it by ten. To check a recent change, tap the center spark and open History.

Espurna saves your match on the device so you can pick up where you left off. Play offline in English, Catalan or Spanish, with no accounts or ads.

Espurna is an independent, unofficial app. It is not affiliated with, sponsored by or endorsed by Wizards of the Coast.

## Español (España)

**Nombre** Espurna: Contador de vidas

**Subtítulo** MTG: Commander y 1v1

**Palabras clave** cartas,partida,veneno,daño,historial,marcador,mesa,comandante

Espurna es un contador de vidas para Magic: The Gathering (MTG). Con un móvil o una tableta en el centro de la mesa, cada jugador ve sus vidas desde su lado. Elegid los colores y tirad los dados para decidir quién empieza.

Jugad a Commander uno contra uno o en grupos de hasta 6 jugadores. Empezad con 40 vidas o elegid otra cantidad. Espurna recuerda las vidas iniciales para cada número de jugadores.

Tocad el mapa de quien recibe el daño e indicad qué comandante lo ha causado. Espurna resta las vidas automáticamente y marca en rojo a quien recibe 21 puntos de daño de un mismo comandante. Deslizad el dedo desde las vidas hacia el centro para ajustar los contadores de veneno y el impuesto de cada comandante.

Para jugar entre dos sin comandantes, desactivad Commander y elegid una partida única o un encuentro al mejor de tres. Anotad las victorias y los empates sin perder de vista el marcador.

Tocad + o − para sumar o restar una vida, o mantened pulsado el botón para cambiar el total de diez en diez. Para repasar los últimos cambios, tocad la chispa central y abrid el historial.

Espurna guarda la partida en el dispositivo para que podáis retomarla. Jugad sin conexión, sin cuentas ni anuncios, en español, catalán o inglés.

Espurna es una aplicación independiente y no oficial. No está afiliada a Wizards of the Coast ni cuenta con su patrocinio o aval.

## Review notes

Espurna tracks life for physical card games. No sign-in or network connection is required. Turn on Commander, choose 2–6 players, tap Start without rolling and dismiss the first-game guide if shown. Tap the defending player’s map and adjust an opposing tile to see damage and life update together. Tap × to return. Swipe toward the center to see poison and commander tax. Tap the center spark for History. For 1v1 Commander, choose 2 players under Commander. For a two-player match without Commander tracking, turn Commander off.

See the [release checklist](../release.md) before submitting.

## Regenerate

On an Apple silicon Mac with Xcode, the iOS 26.5 simulator runtime, CocoaPods and Node 24, run from the repository root:

```sh
npm ci
npx expo prebuild --platform ios --no-install
pod install --project-directory=ios
bash scripts/ios-assets.sh
```

The simulator build uses an alternate entry point with sample matches and no storage writes. The script creates and deletes its own simulators. Check the images after generation, especially after changing animation timings or simulator runtimes. [Apple screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)
