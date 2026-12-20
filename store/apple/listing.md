# Espurna for iPhone and iPad

Use the numbered PNGs in each language folder. The first two show a duel and setup, followed by dice, match options, Commander and history.

| Localization | Large iPhone · 1320 × 2868 | 13-inch iPad · 2064 × 2752 |
| --- | --- | --- |
| Català | [iPhone](ca/iphone) | [iPad](ca/ipad) |
| English (US) | [iPhone](en-US/iphone) | [iPad](en-US/ipad) |
| Español (España) | [iPhone](es-ES/iphone) | [iPad](es-ES/ipad) |

The build includes the [1024 × 1024 icon](../../assets/icon.png). Check name availability, [support URL](https://rogerclotet.github.io/espurna/support.html), copyright, category (suggested Utilities), age rating, territories and [privacy policy](https://rogerclotet.github.io/espurna/privacy.html) before submitting. Verify privacy and export compliance against the shipping binary.

## Català

**Nom** Espurna: Comptador de vides

**Subtítol** Duels, Commander i daus

**Paraules clau** cartes,partida,verí,dany,historial,marcador,taula,d20,comandant

Poseu l’iPhone o l’iPad al mig de la taula. Cada jugador veu les seves vides del dret. Toqueu el signe més o menys per canviar el total d’un en un o manteniu-lo premut per sumar-ne o restar-ne deu.

Jugueu un duel a una partida o al millor de tres. En una partida de Commander de quatre jugadors, toqueu el mapa per anotar el dany de cada comandant. Espurna també resta les vides corresponents. Feu lliscar el dit cap al centre per veure els comptadors de verí i el cost addicional dels comandants.

Tireu els daus per decidir qui comença. Si hi ha empat, Espurna torna a tirar. Toqueu l’espurna central per consultar l’historial de canvis o anotar el resultat.

La partida es desa al dispositiu. Podeu jugar sense connexió, sense comptes ni anuncis, en català, castellà o anglès.

Espurna és una aplicació independent i no oficial. No està afiliada, patrocinada ni avalada per Wizards of the Coast.

## English (US)

**Name** Espurna: Life Counter

**Subtitle** Duels, Commander and dice

**Keywords** cards,tabletop,score,tracker,poison,damage,history,match,d20,tax,multiplayer

Put your iPhone or iPad in the middle of the table. Each player sees their life total right side up. Tap plus or minus to change it by one, or hold to change it by ten.

Play a single duel or a best-of-three match. In four-player Commander, tap the map to track damage from each commander. Espurna adjusts your life total at the same time. Swipe toward the center to track poison and commander tax.

Roll dice to decide who goes first. Espurna rerolls ties. Tap the spark in the middle to check the history of life changes or record a result.

Your match is saved on your device. Play offline in English, Catalan or Spanish, with no accounts or ads.

Espurna is an independent, unofficial app. It is not affiliated with, sponsored by or endorsed by Wizards of the Coast.

## Español (España)

**Nombre** Espurna: Contador de vidas

**Subtítulo** Duelos, Commander y dados

**Palabras clave** cartas,partida,veneno,daño,historial,marcador,mesa,d20,comandante

Colocad el iPhone o el iPad en el centro de la mesa. Cada jugador ve sus vidas desde su lado. Tocad el signo más o menos para cambiar el total de uno en uno o mantenedlo pulsado para sumar o restar diez.

Jugad un duelo a una partida o al mejor de tres. En una partida de Commander de cuatro jugadores, tocad el mapa para anotar el daño de cada comandante. Espurna también resta las vidas correspondientes. Deslizad el dedo hacia el centro para llevar la cuenta del veneno y del coste adicional de los comandantes.

Tirad los dados para decidir quién empieza. Si hay empate, Espurna vuelve a tirar. Tocad la chispa central para consultar el historial de cambios o anotar el resultado.

La partida se guarda en el dispositivo. Podéis jugar sin conexión, sin cuentas ni anuncios, en español, catalán o inglés.

Espurna es una aplicación independiente y no oficial. No está afiliada a Wizards of the Coast ni cuenta con su patrocinio o aval.

## Review notes

No sign-in or network connection is required. Choose Duel or Commander, then Start match. Dismiss the guide and tap a life control. Tap the central spark for History. In Commander, tap a player's map and adjust an opposing tile to see damage and life update together.

## Regenerate

On an Apple silicon Mac with Xcode, the iOS 26.5 simulator runtime, CocoaPods and Node 24, run from the repository root:

```sh
npm ci
npx expo prebuild --platform ios --no-install
pod install --project-directory=ios
bash scripts/ios-assets.sh
```

The simulator build uses an alternate entry point with sample matches and no storage writes. The script creates and deletes its own simulators. Check the images after generation, especially after changing animation timings or simulator runtimes. [Apple screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)
