# E-Ink Wetter-Karte für Home Assistant

Eine kontrastreiche Schwarz-Weiß-Wetterkarte für Lovelace, gebaut für E-Ink-Displays wie TRMNL oder Inkplate. Das Layout entspricht dem Wetterbereich eines Inkplate-10-Displays mit ESPHome:

```
            [Uhrzeit]            (optional)
         großes Wetter-Icon
        🌡  1,8 °C
────────────────────────────────
 ▲  2 °C   ☁   Heute
 ▼  1 °C   🌧   0,0 mm
────────────────────────────────
 ▲  5 °C   ☁   Morgen
 ▼  0 °C   🌧   0,0 mm
```

- Reines Schwarz-Weiß, keine Schatten, keine Farben
- Werte aus eigenen Sensoren oder automatisch aus der Tagesvorhersage einer `weather.*`-Entität
- Nacht-Icons über `sun.sun`
- Alle Optionen, Schriftgrößen und Abstände im visuellen Editor einstellbar

## Installation

### Über HACS / Marketplace (benutzerdefiniertes Repository)

1. **Marketplace** (bzw. HACS) öffnen → **Benutzerdefiniertes Repository hinzufügen**
2. URL dieses Repositorys eintragen, Typ **Dashboard**
3. „E-Ink Wetter-Karte“ installieren und den Browser neu laden

### Manuell

1. `eink-weather-card.js` nach `/config/www/eink-weather-card.js` kopieren
2. Unter **Einstellungen → Dashboards → Ressourcen** hinzufügen:
   - URL: `/local/eink-weather-card.js?v=2.1.0`
   - Typ: JavaScript-Modul
3. Browser hart neu laden (Strg/Cmd + Umschalt + R)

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
| `icon_map` | Eigene Icons je Wetterlage, z. B. `partlycloudy: mdi:weather-partly-cloudy` | – |

Leere oder nicht verfügbare Sensoren werden automatisch aus der Vorhersage ersetzt.

### Anzeige

| Option | Beschreibung | Standard |
|---|---|---|
| `show_clock` | Große Uhrzeit oben | `false` |
| `show_icon` | Großes Wetter-Icon | `true` |
| `show_temperature` | Außentemperatur | `true` |
| `show_today` / `show_tomorrow` | Blöcke Heute / Morgen | `true` |
| `label_today` / `label_tomorrow` | Beschriftungen | `Heute` / `Morgen` |
| `temperature_decimals` | Nachkommastellen der Außentemperatur (0–2) | `1` |
| `scale` | Faktor für alle Größen und Abstände | `1` |

### Schriftgrößen (px)

| Option | Element | Standard |
|---|---|---|
| `clock_size` | Uhrzeit | `104` |
| `icon_size` | Großes Wetter-Icon | `160` |
| `temp_size` | Außentemperatur | `54` |
| `temp_icon_size` | Thermometer-Icon | `56` |
| `block_font_size` | Text Heute/Morgen | `28` |
| `block_icon_size` | Icons Heute/Morgen | `30` |

### Abstände (px)

| Option | Element | Standard |
|---|---|---|
| `card_padding` | Innenabstand der Karte | `8` |
| `temp_spacing` | Abstand unter der Außentemperatur | `8` |
| `block_padding` | Innenabstand der Blöcke (oben/unten) | `10` |
| `row_gap` | Zeilenabstand in den Blöcken | `4` |
| `column_gap` | Spaltenabstand in den Blöcken | `10` |
| `value_width` | Breite der Temperaturspalte | `100` |
| `line_width` | Stärke der Trennlinien | `2` |

## Lizenz

MIT
