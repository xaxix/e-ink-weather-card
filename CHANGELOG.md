# Changelog

Alle wichtigen Änderungen je Version. Format angelehnt an [Keep a Changelog](https://keepachangelog.com/de/).

## [2.3.0] – 2026-12-08

### Neu
- **Layouts** (`layout`): neben dem bisherigen Aufbau (`classic`, Standard) gibt es
  - `compact` – Icon und Außentemperatur nebeneinander, Uhrzeit und Datum unten, wie ein kleines Bad-Display,
  - `wide` – Heute und Morgen rechts neben Icon und Außentemperatur.
- **Datum** (`show_date`): Wochentag und Datum, z. B. „Dienstag 08.12.2026“.
- **Zeile „Innen“** (`show_indoor`) mit Innentemperatur und Luftfeuchte aus eigenen Sensoren.
- Schriftgrößen `date_size` und `indoor_size`.
- Im Layout `compact` passen die Standardgrößen zu einem 300 × 400 px großen E-Paper-Display; eigene Werte gehen vor.

Alle neuen Elemente sind standardmäßig aus; bestehende Karten sehen unverändert aus.

## [2.2.0] – 2026-11-30

### Neu
- **Englisch:** „Heute“ und „Morgen“ erscheinen je nach Sprache im Home-Assistant-Profil als
  „Today“ und „Tomorrow“. Andere Sprachen bekommen Englisch.
- Zahlen (Dezimalkomma oder -punkt) folgen dem Zahlenformat im Profil.

### Geändert
- `label_today` / `label_tomorrow` sind jetzt standardmäßig leer; eigene Beschriftungen gelten wie bisher.

## [2.1.1] – 2026-11-30

### Geändert
- README mit neuem Logo und echtem Screenshot der Karte – jetzt auch in HACS sichtbar.
- Badges für HACS-Prüfung, Lint, CodeFactor, Release und Home-Assistant-Version.

An der Karte selbst hat sich nichts geändert.

## [2.1.0] – 2026-11-30

### Neu
- Erste Veröffentlichung als HACS-Repository: Schwarz-Weiß-Wetterkarte im Stil des
  Inkplate-10-Displays, alle Optionen, Schriftgrößen und Abstände im visuellen Editor einstellbar.
