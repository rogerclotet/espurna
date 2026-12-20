# Espurna · Google Play listing

Catalan is the default listing language. Each section gives the title, short description and full description in order.

## Català

Espurna: Comptador de vides

Comptador de vides per a MTG, amb Commander per a quatre jugadors i duels 1v1.

Espurna és un comptador de vides per a Magic: The Gathering (MTG). Poseu el dispositiu al mig de la taula per jugar a Commander entre quatre o fer un duel 1v1. Cada jugador veu les seves vides del dret.

A Commander, toqueu el mapa de qui rep el dany i indiqueu quin comandant l’ha fet. Espurna resta les vides i compta el dany de cada comandant per separat. Quan un mateix comandant fa 21 punts de dany a un jugador, el mapa ho destaca en vermell. També podeu controlar el cost addicional de cada comandant.

En un duel 1v1, trieu les vides inicials i jugueu una partida o un encontre al millor de tres. Anoteu les victòries i els empats sense perdre de vista el marcador.

Toqueu + o − per sumar o restar una vida, o manteniu el botó premut per canviar-ne deu. Feu lliscar el dit cap al centre per ajustar els comptadors de verí. Si dubteu de quantes vides teníeu, toqueu l’espurna central i consulteu l’historial.

Espurna desa la partida al dispositiu perquè la pugueu reprendre. Jugueu sense connexió, sense comptes ni anuncis, en català, castellà o anglès.

Espurna és una aplicació independent i no oficial. No està afiliada, patrocinada ni avalada per Wizards of the Coast. Magic: The Gathering és una marca de Wizards of the Coast LLC.

## English (United States)

Espurna: Life Counter

MTG life counter for four-player Commander and 1v1. Track damage and history.

Espurna is a life counter for Magic: The Gathering (MTG). Put one device in the middle of the table for four-player Commander or a 1v1 duel. Each player sees their life total right side up.

In Commander, tap the defending player’s map and enter damage from the attacking commander. Espurna subtracts life and tracks damage from each commander separately. A red outline shows when one commander has dealt 21 damage to a player. You can also track commander tax for both partners.

For 1v1, choose your starting life and play a single game or a best-of-three match. Record wins and draws as you go, with the score on the table between you.

Tap + or − to change life by one, or hold to change it by ten. Swipe toward the center to track poison counters. Unsure what your life total was last turn? Tap the center spark to check the history of life changes.

Espurna saves your match on the device so you can pick up where you left off. Play offline in English, Catalan or Spanish, with no accounts or ads.

Espurna is an independent, unofficial app. It is not affiliated with, sponsored by or endorsed by Wizards of the Coast. Magic: The Gathering is a trademark of Wizards of the Coast LLC.

## Español (España)

Espurna: Contador de vidas

Contador de vidas para MTG, con Commander para cuatro jugadores y duelos 1v1.

Espurna es un contador de vidas para Magic: The Gathering (MTG). Colocad el dispositivo en el centro de la mesa para jugar a Commander entre cuatro o disputar un duelo 1v1. Cada jugador ve sus vidas desde su lado de la mesa.

En Commander, tocad el mapa de quien recibe el daño e indicad qué comandante lo ha causado. Espurna resta las vidas y lleva la cuenta del daño de cada comandante por separado. Cuando un mismo comandante hace 21 puntos de daño a un jugador, el mapa lo indica en rojo. También podéis controlar el coste adicional de cada comandante.

En un duelo 1v1, elegid las vidas iniciales y jugad una partida o un encuentro al mejor de tres. Anotad las victorias y los empates sin perder de vista el marcador.

Tocad + o − para sumar o restar una vida, o mantened pulsado el botón para cambiar el total de diez en diez. Deslizad el dedo hacia el centro para ajustar los contadores de veneno. Si dudáis de cuántas vidas teníais, tocad la chispa central y consultad el historial.

Espurna guarda la partida en el dispositivo para que podáis retomarla. Jugad sin conexión, sin cuentas ni anuncios, en español, catalán o inglés.

Espurna es una aplicación independiente y no oficial. No está afiliada a Wizards of the Coast ni cuenta con su patrocinio o aval. Magic: The Gathering es una marca de Wizards of the Coast LLC.

## Console checklist

- Suggested classification is App → Tools. Espurna keeps score during physical games. Confirm category, pricing, countries, intended audience and age groups yourself.
Use the shared [icon](icon.png) and select the artwork for each Play listing language. Upload Commander, 1v1, history, match options and setup in numbered order.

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
