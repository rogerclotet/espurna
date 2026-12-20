# Espurna · Google Play listing

Catalan is the default listing language. Each section gives the title, short description and full description in order.

## Català

Espurna: Comptador de vides

Comptador de vides per a MTG i altres jocs de cartes, amb daus i marcador.

Espurna és un comptador de vides pensat per a jugadors de Magic: The Gathering (MTG) i altres jocs de cartes. Controleu les vides, tireu els daus i registreu els resultats de les partides des d’un sol dispositiu.

Poseu el mòbil o la tauleta al centre de la taula. Cada jugador veu les seves vides del dret i pot tocar + o − sense girar la pantalla.

Trieu les vides inicials i jugueu una partida o un duel al millor de tres. Per decidir qui comença, tireu un dau de vint cares o bé un o dos daus de sis cares. Si empateu, Espurna torna a tirar els daus.

Amb quatre jugadors, trieu Commander per registrar el dany de cada comandant. Feu lliscar el dit cap al centre per ajustar els comptadors de verí i el cost addicional dels comandants.

Toqueu l’espurna central per anotar una victòria o un empat, consultar l’historial o tornar a la pantalla inicial. Quan algú arriba a zero, podeu confirmar el resultat o continuar jugant.

Espurna desa la partida al dispositiu perquè la pugueu reprendre. Jugueu sense connexió en català, castellà o anglès, amb el tema clar o fosc. Sense comptes ni anuncis.

Espurna és una aplicació independent i no oficial. No està afiliada, patrocinada ni avalada per Wizards of the Coast. Magic: The Gathering és una marca de Wizards of the Coast LLC.

## English (United States)

Espurna: Life Counter

Life counter for MTG and other card games, with dice and match tracking.

Espurna is a life counter for players of Magic: The Gathering (MTG) and other card games. Track life totals, roll dice and record game results on one device.

Put your phone or tablet in the middle of the table. Each player sees their own life total right side up and can tap + or − without turning the screen.

Choose your starting life and play a single game or a best-of-three match. Roll a D20, one six-sided die or two six-sided dice to decide who goes first. Espurna rerolls ties for you.

Choose Commander for four players. Track damage from each commander and swipe toward the center to adjust poison and commander tax.

Tap the spark in the center to record a win or a draw, view history or return home. When a player reaches zero, you can confirm the result or keep playing.

Espurna saves your match on the device so you can pick up where you left off. Play offline in English, Catalan or Spanish, with light and dark themes. No account or ads.

Espurna is an independent, unofficial app. It is not affiliated with, sponsored by or endorsed by Wizards of the Coast. Magic: The Gathering is a trademark of Wizards of the Coast LLC.

## Español (España)

Espurna: Contador de vidas

Contador de vidas para MTG y otros juegos de cartas, con dados y marcador.

Espurna es un contador de vidas pensado para jugadores de Magic: The Gathering (MTG) y otros juegos de cartas. Llevad la cuenta de las vidas, tirad los dados y registrad los resultados de las partidas desde un solo dispositivo.

Colocad el móvil o la tableta en el centro de la mesa. Cada jugador ve sus vidas desde su lado y puede tocar + o − sin girar la pantalla.

Elegid las vidas iniciales y jugad una partida o un duelo al mejor de tres. Para decidir quién empieza, tirad un dado de veinte caras o uno o dos dados de seis caras. Si empatáis, Espurna vuelve a tirar los dados.

Con cuatro jugadores, elegid Commander para registrar el daño de cada comandante. Deslizad el dedo hacia el centro para ajustar los contadores de veneno y el coste adicional de los comandantes.

Tocad la chispa central para registrar una victoria o un empate, consultar el historial o volver a la pantalla de inicio. Cuando alguien llega a cero, podéis confirmar el resultado o seguir jugando.

Espurna guarda la partida en el dispositivo para que podáis retomarla. Jugad sin conexión en español, catalán o inglés, con el tema claro u oscuro. Sin cuentas ni anuncios.

Espurna es una aplicación independiente y no oficial. No está afiliada a Wizards of the Coast ni cuenta con su patrocinio o aval. Magic: The Gathering es una marca de Wizards of the Coast LLC.

## Console checklist

- Suggested classification is App → Tools. Espurna keeps score during physical games. Confirm category, pricing, countries, intended audience and age groups yourself.
Use the shared [icon](icon.png) and select the artwork for each Play listing language. Upload each set of six screenshots in numbered order.

| Language | Feature graphic | Phone | 7-inch tablet | 10-inch tablet |
| --- | --- | --- | --- | --- |
| Català | [Graphic](ca/feature.png) | [Phone](ca/phone) | [7-inch](ca/tablet-7) | [10-inch](ca/tablet-10) |
| English | [Graphic](en-US/feature.png) | [Phone](en-US/phone) | [7-inch](en-US/tablet-7) | [10-inch](en-US/tablet-10) |
| Español | [Graphic](es-ES/feature.png) | [Phone](es-ES/phone) | [7-inch](es-ES/tablet-7) | [10-inch](es-ES/tablet-10) |

The screenshots use the shared Expo web UI. Compare them with Android before publishing. To regenerate all three sets after installing dependencies and Playwright Chromium, run `npx expo export --platform web && node scripts/play-assets.mjs`. [Graphic requirements](https://support.google.com/googleplay/android-developer/answer/9866151)

- Put [release notes](../../docs/store-releases.md#release-notes) in the GitHub Release description. Keep them separate from the store listing.
- Proposed support and privacy email is roger@clotet.dev from the public GitHub profile. Confirm it and the support email retention practice in the [privacy policy](../../docs/privacy.html) before publishing. Replace the address in the policy and app strings if needed.
- Enter [the published privacy policy](https://rogerclotet.github.io/espurna/privacy.html) under App content. Use the [support page](https://rogerclotet.github.io/espurna/support.html) for the website. The [Pages workflow](../../.github/workflows/privacy-pages.yml) publishes both pages and their assets from `main`. Keep the Pages source set to GitHub Actions. Verify the URL signed out after updates.
- Based on the current source, all features are accessible without credentials, there are no ads, accounts, purchases or user posts, and match data stays in local storage. Verify the final build and SDK behavior before declaring no data collected or shared. Complete the rating questionnaire, target audience, declarations and any regional requirements using your actual circumstances. [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469)
