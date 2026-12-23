# Espurna for iPhone and iPad

Use the numbered PNGs in each language folder. Lead with Commander, then 1v1, history, match options and setup.

| Localization | Large iPhone · 1320 × 2868 | Medium iPhone · 1206 × 2622 | 13-inch iPad · 2064 × 2752 |
| --- | --- | --- | --- |
| Català | [Large](ca/iphone) | [Medium](ca/iphone-medium) | [iPad](ca/ipad) |
| English (US) | [Large](en-US/iphone) | [Medium](en-US/iphone-medium) | [iPad](en-US/ipad) |
| Español (España) | [Large](es-ES/iphone) | [Medium](es-ES/iphone-medium) | [iPad](es-ES/ipad) |

The build includes the [1024 × 1024 icon](../../assets/icon.png). Check name availability, [support URL](https://rogerclotet.github.io/espurna/support.html), copyright, category (suggested Utilities), age rating, territories and [privacy policy](https://rogerclotet.github.io/espurna/privacy.html) before submitting. Verify privacy and export compliance against the shipping binary.

## Català

**Nom** Espurna: Comptador de vides

**Subtítol** MTG: Commander i 1v1

**Paraules clau** cartes,partida,verí,dany,historial,marcador,taula,comandant

Espurna és un comptador de vides per a Magic: The Gathering (MTG). Poseu el dispositiu al mig de la taula per jugar a Commander de 2 a 6 jugadors o una partida al millor de tres. Cada jugador veu les seves vides del dret.

A Commander, toqueu el mapa de qui rep el dany i indiqueu quin comandant l’ha fet. Espurna resta les vides i compta el dany de cada comandant per separat. Quan un mateix comandant fa 21 punts de dany a un jugador, el mapa ho destaca en vermell. També podeu controlar el cost addicional de cada comandant.

Amb Commander desactivat, trieu les vides inicials i jugueu una partida o un encontre al millor de tres. Anoteu les victòries i els empats sense perdre de vista el marcador.

Toqueu + o − per sumar o restar una vida, o manteniu el botó premut per canviar-ne deu. Feu lliscar el dit cap al centre per ajustar els comptadors de verí. Si dubteu de quantes vides teníeu, toqueu l’espurna central i consulteu l’historial.

Espurna desa la partida al dispositiu perquè la pugueu reprendre. Jugueu sense connexió, sense comptes ni anuncis, en català, castellà o anglès.

Espurna és una aplicació independent i no oficial. No està afiliada, patrocinada ni avalada per Wizards of the Coast.

## English (US)

**Name** Espurna: Life Counter

**Subtitle** MTG: Commander and 1v1

**Keywords** cards,tabletop,score,tracker,poison,damage,history,match,tax,multiplayer

Espurna is a life counter for Magic: The Gathering (MTG). Put one device in the middle of the table for Commander with 2 to 6 players or a best-of-three match. Each player sees their life total right side up.

In Commander, tap the defending player’s map and enter damage from the attacking commander. Espurna subtracts life and tracks damage from each commander separately. A red outline shows when one commander has dealt 21 damage to a player. You can also track commander tax for both partners.

With Commander off, choose your starting life and play a single game or a best-of-three match. Record wins and draws as you go, with the score on the table between you.

Tap + or − to change life by one, or hold to change it by ten. Swipe toward the center to track poison counters. Unsure what your life total was last turn? Tap the center spark to check the history of life changes.

Espurna saves your match on the device so you can pick up where you left off. Play offline in English, Catalan or Spanish, with no accounts or ads.

Espurna is an independent, unofficial app. It is not affiliated with, sponsored by or endorsed by Wizards of the Coast.

## Español (España)

**Nombre** Espurna: Contador de vidas

**Subtítulo** MTG: Commander y 1v1

**Palabras clave** cartas,partida,veneno,daño,historial,marcador,mesa,comandante

Espurna es un contador de vidas para Magic: The Gathering (MTG). Colocad el dispositivo en el centro de la mesa para jugar a Commander de 2 a 6 jugadores o un encuentro al mejor de tres. Cada jugador ve sus vidas desde su lado de la mesa.

En Commander, tocad el mapa de quien recibe el daño e indicad qué comandante lo ha causado. Espurna resta las vidas y lleva la cuenta del daño de cada comandante por separado. Cuando un mismo comandante hace 21 puntos de daño a un jugador, el mapa lo indica en rojo. También podéis controlar el coste adicional de cada comandante.

Con Commander desactivado, elegid las vidas iniciales y jugad una partida o un encuentro al mejor de tres. Anotad las victorias y los empates sin perder de vista el marcador.

Tocad + o − para sumar o restar una vida, o mantened pulsado el botón para cambiar el total de diez en diez. Deslizad el dedo hacia el centro para ajustar los contadores de veneno. Si dudáis de cuántas vidas teníais, tocad la chispa central y consultad el historial.

Espurna guarda la partida en el dispositivo para que podáis retomarla. Jugad sin conexión, sin cuentas ni anuncios, en español, catalán o inglés.

Espurna es una aplicación independiente y no oficial. No está afiliada a Wizards of the Coast ni cuenta con su patrocinio o aval.

## Review notes

Espurna tracks life for physical card games. No sign-in or network connection is required. Turn on Commander, tap Start without rolling and dismiss the guide. Tap the defending player’s map and adjust an opposing tile to see damage and life update together. Tap the center × to return. Swipe toward the center to see poison and commander tax. Tap the center spark for History. For 1v1 Commander, choose 2 players under Commander. For a two-player match without Commander tracking, turn Commander off.

## Regenerate

On an Apple silicon Mac with Xcode, the iOS 26.5 simulator runtime, CocoaPods and Node 24, run from the repository root:

```sh
npm ci
npx expo prebuild --platform ios --no-install
pod install --project-directory=ios
bash scripts/ios-assets.sh
```

The simulator build uses an alternate entry point with sample matches and no storage writes. The script creates and deletes its own simulators. Check the images after generation, especially after changing animation timings or simulator runtimes. [Apple screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)
