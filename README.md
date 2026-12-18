# Nordheim — Saga der Jarls

Een browser-MMO-prototype in de geest van Old School RuneScape, maar vanuit het
Viking-perspectief: fjorden, jarldommen, drakkars en plundertochten in plaats van
kastelen en ridders.

## Spelen

Geen build-stap, geen dependencies — open `index.html` direct in je browser, of
serveer de map:

```bash
cd nordheim
python3 -m http.server 8080
# http://localhost:8080
```

Voortgang wordt automatisch opgeslagen in `localStorage` ("Bewaar" bewaart
handmatig, "Herstart" wist je saga).

## Het spel

### Kundigheden (20 skills, OSRS-xp-curve, niveau 1–99)

| Verzamelen | Ambachten | Strijd |
|---|---|---|
| Houthakken | Smeden | Wapenkunde |
| Mijnbouw | Houtbewerking | Boogschieten |
| Vissen | Lederen | Schildkunst |
| Jacht | Weven | Seiðr (runemagie) |
| Kruidenier | Brouwen | Sluipkunst |
| Akkerbouw | Koken | |
| Strandschatten | Runesnijden | |
| | Scheepsbouw | |

### Kernloop

1. **Verzamel** op de kaart: bomen, ertsen, visgronden, jachtgebieden, kruiden,
   akkers en het strand. Bronnen raken uitgeput en herstellen na een tijd.
2. **Verwerk** grondstoffen in het Ambacht-paneel: smelt staven, weef zeil,
   brouw mede, snij runen, kook feestmalen.
3. **Vecht**: wolven, struikrovers, draugr, een bergtrol en de Jotun-boss.
   Schilden blokkeren (Schildkunst-xp), sluipaanval openen gevechten met een
   zware klap, en runen geven Seiðr-spreuken.
4. **Bouw de drakkar** — het einddoel: kiel, romp, mast en zeil vergen bijna
   alle ambachten. Met je eigen langschip openen de *plundertochten* langs de
   zuidkust (kustwacht + buitrijke plundertochten).

### Dood

Je ontwaakt bij je grafschip met de helft van je leven; de helft van je beurs
(geen gedragen wapens/schilden) blijft bij het wrak achter.

## Architectuur

```
index.html      lay-out: skillsbalk, kaart, log, tabbladen
css/style.css   donker Noords thema
js/data.js      xp-tabel, skills, items, recepten, bronnen, vijanden, kaart
js/game.js      state, tick-loop (600 ms), verzamelen, ambacht, gevecht, save
js/ui.js        renderen + event-wiring
```

Pure vanilla JS (geen framework, geen build). Alle spelbalans staat in
`js/data.js` — nieuwe bronnen, recepten of vijanden toevoegen is één
data-blok.

## Roadmap-ideeën

- Jarldom-reputatie en De Thing (spelervergadering)
- Handel over zee met wisselende havenprijzen (Knarr)
- Player housing: eigen boerderij en scheepswerf
- Feesthallen met groepsbuffs
- Multiplayer-server (WebSocket) voor gedeelde raids
