# E-Ink Wetter-Karte für Home Assistant

[![HACS](https://github.com/xaxix/e-ink-weather-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/xaxix/e-ink-weather-card/actions/workflows/hacs.yml)
[![Lint](https://github.com/xaxix/e-ink-weather-card/actions/workflows/lint.yml/badge.svg)](https://github.com/xaxix/e-ink-weather-card/actions/workflows/lint.yml)
[![CodeFactor](https://www.codefactor.io/repository/github/xaxix/e-ink-weather-card/badge)](https://www.codefactor.io/repository/github/xaxix/e-ink-weather-card)
[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz)
[![Release](https://img.shields.io/github/v/release/xaxix/e-ink-weather-card)](https://github.com/xaxix/e-ink-weather-card/releases)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2024.8%2B-41BDF5?logo=home-assistant&logoColor=white)](https://www.home-assistant.io)

<p align="center"><img src="https://raw.githubusercontent.com/xaxix/e-ink-weather-card/main/assets/logo.svg" alt="E-Ink Wetter-Karte" width="400"></p>

[Änderungen je Version (CHANGELOG)](https://github.com/xaxix/e-ink-weather-card/blob/main/CHANGELOG.md)

Eine kontrastreiche Schwarz-Weiß-Wetterkarte für Lovelace, gebaut für E-Ink-Displays wie TRMNL oder Inkplate. Das Layout entspricht dem Wetterbereich eines Inkplate-10-Displays mit ESPHome:

<p align="center"><img src="https://raw.githubusercontent.com/xaxix/e-ink-weather-card/main/assets/card-preview.png" alt="Kartenvorschau: großes Wetter-Icon (Mond hinter Wolke), darunter Thermometer mit 2,0 °C; Block Heute mit Höchst- und Tiefsttemperatur 2 °C, Wetter-Icon und 0,0 mm Niederschlag; Block Morgen mit 5 °C und 0 °C, Wetter-Icon und 0,0 mm" width="420"></p>

- Reines Schwarz-Weiß, keine Schatten, keine Farben
- Werte aus eigenen Sensoren oder automatisch aus der Tagesvorhersage einer `weather.*`-Entität
- Drei Layouts: klassisch untereinander, kompakt wie ein kleines Bad-Display, breit mit Heute/Morgen neben dem Wetter-Icon
- Optional: Uhrzeit, Datum und eine Zeile mit Innentemperatur und Luftfeuchte – jedes Element einzeln an- und abschaltbar
- Nacht-Icons über `sun.sun`
- Deutsch und Englisch: Beschriftungen und Zahlenformat folgen der Sprache und dem Zahlenformat im Home-Assistant-Profil
- Alle Optionen, Schriftgrößen und Abstände im visuellen Editor einstellbar

## Installation

### Über HACS / Marketplace (benutzerdefiniertes Repository)

1. **Marketplace** (bzw. HACS) öffnen → **Benutzerdefiniertes Repository hinzufügen**
2. URL dieses Repositorys eintragen, Typ **Dashboard**
3. „E-Ink Wetter-Karte“ installieren und den Browser neu laden

### Manuell

1. `eink-weather-card.js` nach `/config/www/eink-weather-card.js` kopieren
2. Unter **Einstellungen → Dashboards → Ressourcen** hinzufügen:
   - URL: `/local/eink-weather-card.js?v=2.3.0`
   - Typ: JavaScript-Modul
3. Browser hart neu laden (Strg/Cmd + Umschalt + R)

## Layouts

Das Layout wählst du im Editor unter **Anzeige → Layout** (`layout`). Alle Elemente lassen sich in jedem Layout einzeln an- und abschalten.

| Layout | Aufbau |
|---|---|
| `classic` (Standard) | Alles untereinander: Uhrzeit, großes Icon, Außentemperatur, Heute, Morgen (Bild oben) |
| `compact` | Icon und Außentemperatur nebeneinander, darunter Heute und Morgen, Zeile „Innen“, unten Uhrzeit und Datum. Die Schriftgrößen sind auf ein 300 × 400 px großes E-Paper-Display abgestimmt (Spalte „kompakt“ unter [Schriftgrößen](#schriftgrößen-px)); eigene Werte gehen vor |
| `wide` | Icon und Außentemperatur links, Heute und Morgen rechts daneben – nutzt breite Spalten ohne leeren Rand |

<p align="center">
  <img src="https://raw.githubusercontent.com/xaxix/e-ink-weather-card/main/assets/layout-compact.png" alt="Layout kompakt: oben Wolken-Icon und 2 °C nebeneinander, darunter Heute 3/1 °C mit 0,0 mm und Morgen 9/3 °C mit 4,1 mm, dann Innen 23 °C und 38 % Luftfeuchte, unten groß 16:12 und Dienstag 08.12.2026" width="240">
  <img src="https://raw.githubusercontent.com/xaxix/e-ink-weather-card/main/assets/layout-wide.png" alt="Layout breit: links großes Wolken-Icon mit 2,0 °C, rechts daneben durch eine Linie getrennt die Blöcke Heute und Morgen, darunter Innen 23,2 °C und 38 % Luftfeuchte" width="520">
</p>

Beispiel wie im Bild links:

```yaml
type: custom:eink-weather-card
entity: weather.forecast_home
layout: compact
show_clock: true
show_date: true
show_indoor: true
indoor_temperature_entity: sensor.bad_temperatur
indoor_humidity_entity: sensor.bad_luftfeuchte
temperature_decimals: 0
```

## Konfiguration

Die Karte lässt sich vollständig im visuellen Editor einrichten. Minimal:

```yaml
type: custom:eink-weather-card
entity: weather.forecast_home
```

Vollständiges Beispiel:

```yaml
type: custom:eink-weather-card
entity: weather.forecast_home
temperature_entity: sensor.aussentemperatur
today:
  max: sensor.tagesmax_temperatur_heute
  min: sensor.tagesmin_temperatur_heute
  precipitation: sensor.niederschlag_heute
  condition: sensor.wetteraussicht_heute
tomorrow:
  max: sensor.tagesmax_temperatur_morgen
  min: sensor.tagesmin_temperatur_morgen
  precipitation: sensor.niederschlag_morgen
  condition: sensor.wetteraussicht_morgen
show_clock: false
scale: 1
block_font_size: 28
```

### Daten

| Option | Beschreibung | Standard |
|---|---|---|
| `entity` | **Pflicht.** `weather.*`-Entität für das große Icon und als Quelle der Tagesvorhersage | – |
| `temperature_entity` | Sensor für die Außentemperatur | Temperatur der Wetter-Entität |
| `today.max` / `.min` / `.precipitation` / `.condition` | Sensoren für heute | Tagesvorhersage, Tag 0 |
| `tomorrow.max` / `.min` / `.precipitation` / `.condition` | Sensoren für morgen | Tagesvorhersage, Tag 1 |
| `indoor_temperature_entity` | Sensor für die Innentemperatur (Zeile „Innen“) | – |
| `indoor_humidity_entity` | Sensor für die Luftfeuchte innen (Zeile „Innen“) | – |
| `icon_map` | Eigene Icons je Wetterlage, z. B. `partlycloudy: mdi:weather-partly-cloudy` | – |

Leere oder nicht verfügbare Sensoren werden automatisch aus der Vorhersage ersetzt.

### Anzeige

| Option | Beschreibung | Standard |
|---|---|---|
| `layout` | `classic`, `compact` oder `wide` (siehe [Layouts](#layouts)) | `classic` |
| `show_clock` | Große Uhrzeit (oben, im Layout `compact` unten) | `false` |
| `show_date` | Wochentag und Datum unter der Uhrzeit, in der Sprache des Profils | `false` |
| `show_icon` | Großes Wetter-Icon | `true` |
| `show_temperature` | Außentemperatur | `true` |
| `show_today` / `show_tomorrow` | Blöcke Heute / Morgen | `true` |
| `show_indoor` | Zeile „Innen“ mit Innentemperatur und Luftfeuchte; erscheint, sobald mindestens einer der beiden Sensoren eingetragen ist | `false` |
| `label_today` / `label_tomorrow` | Eigene Beschriftungen; leer lassen für die Sprache aus dem Profil | `Heute` / `Morgen` (Deutsch), sonst `Today` / `Tomorrow` |
| `temperature_decimals` | Nachkommastellen der Außen- und Innentemperatur (0–2) | `1` |
| `scale` | Faktor für alle Größen und Abstände | `1` |

### Schriftgrößen (px)

| Option | Element | Standard | kompakt |
|---|---|---|---|
| `clock_size` | Uhrzeit | `104` | `110` |
| `date_size` | Datum | `28` | `25` |
| `icon_size` | Großes Wetter-Icon | `160` | `70` |
| `temp_size` | Außentemperatur | `54` | `40` |
| `temp_icon_size` | Thermometer-Icon | `56` | `35` |
| `block_font_size` | Text Heute/Morgen | `28` | `25` |
| `block_icon_size` | Icons Heute/Morgen | `30` | `25` |
| `indoor_size` | Zeile „Innen“ (Text und Icons) | `40` | `40` |

### Abstände (px)

| Option | Element | Standard |
|---|---|---|
| `card_padding` | Innenabstand der Karte | `8` |
| `temp_spacing` | Abstand unter der Außentemperatur | `8` |
| `block_padding` | Innenabstand der Blöcke (oben/unten) | `10` |
| `row_gap` | Zeilenabstand in den Blöcken | `4` |
| `column_gap` | Spaltenabstand in den Blöcken | `10` |
| `value_width` | Breite der Temperaturspalte (kompakt: `85`) | `100` |
| `line_width` | Stärke der Trennlinien | `2` |

## Lizenz

MIT
