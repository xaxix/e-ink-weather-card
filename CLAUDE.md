# E-Ink Wetter-Karte – Hinweise für die Arbeit am Repository

Lovelace-Karte für Home Assistant (HACS, Kategorie Dashboard/Plugin), eine Datei
`eink-weather-card.js` ohne Build-Schritt. Code-Kommentare und Commits auf Englisch,
Nutzer-Kommunikation, README und CHANGELOG auf Deutsch.

README, CHANGELOG, Logo, Badges und Releases pflegt der Skill **`repo-docs`** aus dem
Marketplace [`xaxix/claude-skills`](https://github.com/xaxix/claude-skills) (Plugin
`repo-docs@xaxix-skills`). Bei jeder für Nutzer sichtbaren Änderung und bei jedem Release seinen
Ablauf befolgen. Ist der Skill in der Sitzung nicht geladen, dessen `SKILL.md` und `references/`
direkt aus dem Repo lesen.

## Entwicklung
- Prüfung: `node --check eink-weather-card.js` (wie `.github/workflows/lint.yml`).
- Neue Anzeigeoptionen standardmäßig aus; mit Standardkonfiguration soll die Karte unverändert aussehen.
- CI: `.github/workflows/hacs.yml` (HACS-Prüfung, Kategorie `plugin`) und `lint.yml` – beide grün.
  Kein hassfest: das prüft nur Integrationen unter `custom_components/`.

## repo-docs
- Sprache: Deutsch.
- Dateien: `README.md`, `CHANGELOG.md`, `assets/`.
- Feldnamen: `LABELS` in `eink-weather-card.js`; Standardwerte: `DEFAULTS` ebenda.
- Version: Kopfkommentar `* Version X.Y.Z` in `eink-weather-card.js` und `?v=X.Y.Z` in der
  Ressourcen-URL im README.
- Prüfungen: `node --check eink-weather-card.js` plus `check_docs.py` aus dem Skill.
- Bilder: Icons und Logo über `assets/make_icons.py`; Kartenvorschau `assets/card-preview.png`.
  Bilder im README immer mit absoluter URL
  (`https://raw.githubusercontent.com/xaxix/e-ink-weather-card/main/assets/...`) – HACS zeigt
  relative Pfade nicht an. HACS zeigt das README des neuesten Releases, nicht von `main`.
- Releases: über `.github/workflows/release.yml` (Modus **Entwurf**). Ablauf: Version +
  CHANGELOG-Abschnitt auf `main` pushen, warten bis beide CI-Workflows grün sind, dann
  `gh api repos/xaxix/e-ink-weather-card/actions/workflows/release.yml/dispatches -f ref=main
  -f "inputs[version]=X.Y.Z"`. Der Workflow prüft Tag = Kartenversion, Commit auf `main`,
  CHANGELOG-Abschnitt, Lint und HACS und legt einen **Entwurf** an; der Nutzer veröffentlicht ihn.
  Release-Text aus dem CHANGELOG (`.github/scripts/release_notes.py`, hängt den Hinweis zum
  Browser-Neuladen an). Nie Tags verschieben oder löschen, keine Releases direkt anlegen oder
  veröffentlichen, keine Repo-Einstellungen ändern. Nach dem Lauf prüfen und dem Nutzer den Link
  zum Entwurf geben.
- Commits: `git -c user.name="xaxix" -c user.email="xaxix@users.noreply.github.com"`, auf `main`.
