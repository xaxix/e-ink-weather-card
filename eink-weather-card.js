/*
 * eink-weather-card – Schwarz-Weiß-Wetterkarte im Stil des Inkplate-10-Displays
 * Version 2.3.0
 *
 * Alle Optionen sind im visuellen Karten-Editor einstellbar.
 *
 * Aufbau (wie ESPHome-Display, linkes Drittel):
 *   [Uhrzeit]
 *   großes Wetter-Icon (aktueller Zustand)
 *   Thermometer + Außentemperatur
 *   ── Heute:  ▲ Max °C  [Icon]  Heute
 *              ▼ Min °C  [Regen] x,x mm
 *   ── Morgen: ▲ Max °C  [Icon]  Morgen
 *              ▼ Min °C  [Regen] x,x mm
 *
 * YAML-Optionen (alle außer entity optional):
 *   entity: weather.xyz
 *   temperature_entity: sensor.aussen
 *   today:    { max, min, precipitation, condition }   (Sensoren; sonst Tagesvorhersage)
 *   tomorrow: { max, min, precipitation, condition }
 *   layout: classic | compact | wide
 *     classic: alles untereinander (Standard)
 *     compact: Icon und Temperatur nebeneinander, Uhrzeit und Datum unten (wie Bad-Display)
 *     wide:    Icon und Temperatur links, Heute/Morgen rechts daneben
 *   show_clock / show_date / show_icon / show_temperature / show_today / show_tomorrow / show_indoor
 *   indoor_temperature_entity / indoor_humidity_entity   (Zeile „Innen“, mit show_indoor)
 *   label_today / label_tomorrow   (leer = je nach Sprache: Heute/Morgen, Today/Tomorrow)
 *   temperature_decimals: 1
 *   scale: 1                     (multipliziert alle Größen und Abstände)
 *   Schriftgrößen (px): clock_size, date_size, icon_size, temp_size, temp_icon_size,
 *                       block_font_size, block_icon_size, indoor_size
 *   Abstände (px):      card_padding, temp_spacing, block_padding, row_gap,
 *                       column_gap, value_width, line_width
 *   icon_map: { partlycloudy: mdi:... }
 */

const ICONS_DAY = {
  "clear-night": "mdi:weather-night",
  cloudy: "mdi:weather-cloudy",
  exceptional: "mdi:weather-cloudy-alert",
  fog: "mdi:weather-fog",
  hail: "mdi:weather-hail",
  lightning: "mdi:weather-lightning",
  "lightning-rainy": "mdi:weather-lightning-rainy",
  partlycloudy: "mdi:weather-partly-cloudy",
  pouring: "mdi:weather-pouring",
  rainy: "mdi:weather-rainy",
  snowy: "mdi:weather-snowy",
  "snowy-rainy": "mdi:weather-snowy-rainy",
  sunny: "mdi:weather-sunny",
  windy: "mdi:weather-windy",
  "windy-variant": "mdi:weather-windy-variant",
};

const ICONS_NIGHT = {
  sunny: "mdi:weather-night",
  partlycloudy: "mdi:weather-night-partly-cloudy",
};

const BAD = ["unknown", "unavailable", "", null, undefined];

const LAYOUTS = ["classic", "compact", "wide"];

const DEFAULTS = {
  layout: "classic",
  show_clock: false,
  show_date: false,
  show_indoor: false,
  show_icon: true,
  show_temperature: true,
  show_today: true,
  show_tomorrow: true,
  temperature_decimals: 1,
  scale: 1,
  // Schriftgrößen (px)
  clock_size: 104,
  date_size: 28,
  icon_size: 160,
  temp_size: 54,
  temp_icon_size: 56,
  block_font_size: 28,
  block_icon_size: 30,
  indoor_size: 40,
  // Abstände (px)
  card_padding: 8,
  temp_spacing: 8,
  block_padding: 10,
  row_gap: 4,
  column_gap: 10,
  value_width: 100,
  line_width: 2,
};

// Sizes of the compact layout, taken from a 300 x 400 px e-paper display (ESPHome);
// they replace DEFAULTS when layout is compact, values set in the config still win
const LAYOUT_DEFAULTS = {
  compact: {
    icon_size: 70,
    temp_size: 40,
    temp_icon_size: 35,
    block_font_size: 25,
    block_icon_size: 25,
    value_width: 85,
    clock_size: 110,
    date_size: 25,
    indoor_size: 40,
  },
};

const LABELS = {
  entity: "Wetter-Entität",
  temperature_entity: "Außentemperatur-Sensor",
  indoor_temperature_entity: "Innentemperatur-Sensor",
  indoor_humidity_entity: "Luftfeuchte-Sensor (innen)",
  layout: "Layout",
  show_date: "Datum anzeigen",
  show_indoor: "Zeile „Innen“ anzeigen (Temperatur, Luftfeuchte)",
  today: "Heute – Sensoren",
  tomorrow: "Morgen – Sensoren",
  max: "Höchsttemperatur",
  min: "Tiefsttemperatur",
  precipitation: "Niederschlag",
  condition: "Wetterlage",
  show_clock: "Uhrzeit anzeigen",
  show_icon: "Großes Wetter-Icon anzeigen",
  show_temperature: "Außentemperatur anzeigen",
  show_today: "Block „Heute“ anzeigen",
  show_tomorrow: "Block „Morgen“ anzeigen",
  label_today: "Beschriftung Heute",
  label_tomorrow: "Beschriftung Morgen",
  temperature_decimals: "Nachkommastellen Außentemperatur",
  scale: "Skalierung (alle Größen)",
  clock_size: "Uhrzeit",
  date_size: "Datum",
  indoor_size: "Zeile „Innen“",
  icon_size: "Großes Wetter-Icon",
  temp_size: "Außentemperatur",
  temp_icon_size: "Thermometer-Icon",
  block_font_size: "Text Heute/Morgen",
  block_icon_size: "Icons Heute/Morgen",
  card_padding: "Innenabstand der Karte",
  temp_spacing: "Abstand unter Außentemperatur",
  block_padding: "Innenabstand der Blöcke (oben/unten)",
  row_gap: "Zeilenabstand in Blöcken",
  column_gap: "Spaltenabstand in Blöcken",
  value_width: "Breite der Temperaturspalte",
  line_width: "Stärke der Trennlinien",
};

// Texts on the card by Home Assistant language; unknown languages fall back to English
const TEXTS = {
  de: { today: "Heute", tomorrow: "Morgen", not_found: "Entität {entity} nicht gefunden" },
  en: { today: "Today", tomorrow: "Tomorrow", not_found: "Entity {entity} not found" },
};

const HELPERS = {
  layout: "Kompakt: wie das Bad-Display, Uhrzeit unten. Breit: Heute/Morgen neben Icon und Temperatur",
  show_indoor: "Braucht mindestens einen der beiden Innen-Sensoren",
  label_today: "Leer lassen für automatische Sprache (Heute / Today)",
  label_tomorrow: "Leer lassen für automatische Sprache (Morgen / Tomorrow)",
  temperature_entity: "Leer lassen, um die Temperatur der Wetter-Entität zu verwenden",
  today: "Leere Felder werden aus der Tagesvorhersage gefüllt",
  tomorrow: "Leere Felder werden aus der Tagesvorhersage gefüllt",
  scale: "Multipliziert alle Schriftgrößen und Abstände",
};

// "Standard: 160 (kompakt: 70)"
const defaultHelper = (name) => {
  if (!(name in DEFAULTS) || typeof DEFAULTS[name] !== "number") return undefined;
  const compact = LAYOUT_DEFAULTS.compact[name];
  return `Standard: ${DEFAULTS[name]}` + (compact !== undefined ? ` (kompakt: ${compact})` : "");
};

const px = (name, max, step = 1) => ({
  name,
  selector: { number: { min: 0, max, step, mode: "box", unit_of_measurement: "px" } },
});

const daySchema = (name) => ({
  type: "expandable",
  name,
  title: LABELS[name],
  schema: [
    {
      type: "grid",
      name: "",
      schema: [
        { name: "max", selector: { entity: { domain: "sensor" } } },
        { name: "min", selector: { entity: { domain: "sensor" } } },
        { name: "precipitation", selector: { entity: { domain: "sensor" } } },
        { name: "condition", selector: { entity: { domain: "sensor" } } },
      ],
    },
  ],
});

class EinkWeatherCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._daily = null;
    this._unsub = null;
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass.states).find((e) => e.startsWith("weather."));
    return { entity: entity || "weather.home" };
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "entity", required: true, selector: { entity: { domain: "weather" } } },
        { name: "temperature_entity", selector: { entity: { domain: "sensor" } } },
        daySchema("today"),
        daySchema("tomorrow"),
        {
          type: "expandable",
          name: "",
          title: "Innen – Sensoren",
          flatten: true,
          schema: [
            {
              type: "grid",
              name: "",
              schema: [
                { name: "indoor_temperature_entity", selector: { entity: { domain: "sensor" } } },
                { name: "indoor_humidity_entity", selector: { entity: { domain: "sensor" } } },
              ],
            },
          ],
        },
        {
          type: "expandable",
          name: "",
          title: "Anzeige",
          flatten: true,
          schema: [
            {
              name: "layout",
              selector: {
                select: {
                  mode: "dropdown",
                  options: [
                    { value: "classic", label: "Klassisch (untereinander)" },
                    { value: "compact", label: "Kompakt (wie Bad-Display)" },
                    { value: "wide", label: "Breit (Heute/Morgen rechts)" },
                  ],
                },
              },
            },
            {
              type: "grid",
              name: "",
              schema: [
                { name: "show_clock", selector: { boolean: {} } },
                { name: "show_date", selector: { boolean: {} } },
                { name: "show_icon", selector: { boolean: {} } },
                { name: "show_temperature", selector: { boolean: {} } },
                { name: "show_today", selector: { boolean: {} } },
                { name: "show_tomorrow", selector: { boolean: {} } },
                { name: "show_indoor", selector: { boolean: {} } },
              ],
            },
            {
              type: "grid",
              name: "",
              schema: [
                { name: "label_today", selector: { text: {} } },
                { name: "label_tomorrow", selector: { text: {} } },
                { name: "temperature_decimals", selector: { number: { min: 0, max: 2, mode: "box" } } },
                { name: "scale", selector: { number: { min: 0.5, max: 3, step: 0.05, mode: "slider" } } },
              ],
            },
          ],
        },
        {
          type: "expandable",
          name: "",
          title: "Schriftgrößen",
          flatten: true,
          schema: [
            {
              type: "grid",
              name: "",
              schema: [
                px("clock_size", 300),
                px("date_size", 100),
                px("icon_size", 400),
                px("temp_size", 200),
                px("temp_icon_size", 200),
                px("block_font_size", 100),
                px("block_icon_size", 100),
                px("indoor_size", 200),
              ],
            },
          ],
        },
        {
          type: "expandable",
          name: "",
          title: "Abstände",
          flatten: true,
          schema: [
            {
              type: "grid",
              name: "",
              schema: [
                px("card_padding", 100),
                px("temp_spacing", 100),
                px("block_padding", 100),
                px("row_gap", 100),
                px("column_gap", 100),
                px("value_width", 300),
                px("line_width", 10),
              ],
            },
          ],
        },
      ],
      computeLabel: (s) => LABELS[s.name] ?? undefined,
      computeHelper: (s) => HELPERS[s.name] ?? defaultHelper(s.name),
    };
  }

  setConfig(config) {
    if (!config.entity || !config.entity.startsWith("weather.")) {
      throw new Error("Bitte eine weather.* Entität angeben");
    }
    this._config = { ...DEFAULTS, ...(LAYOUT_DEFAULTS[config.layout] || {}), today: {}, tomorrow: {}, ...config };
    this._lastKey = null;
    this._resubscribe();
    this._syncTimer();
    this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._resubscribe();
    const key =
      this._lang() +
      this._watched()
        .map((e) => (hass.states[e] ? hass.states[e].last_updated : "-"))
        .join("|") + (this._needsTimer() ? this._clockText() + this._dateText() : "");
    if (key !== this._lastKey) {
      this._lastKey = key;
      this._render();
    }
  }

  connectedCallback() {
    this._resubscribe();
    this._syncTimer();
  }

  disconnectedCallback() {
    if (this._unsub) this._unsub.then((u) => u && u()).catch(() => {});
    this._unsub = null;
    clearInterval(this._timer);
    this._timer = null;
  }

  _syncTimer() {
    const want = this._needsTimer() && this.isConnected;
    if (want && !this._timer) this._timer = setInterval(() => this._render(), 30000);
    if (!want && this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  _needsTimer() {
    return Boolean(this._config?.show_clock || this._config?.show_date);
  }

  getCardSize() {
    return this._config?.show_clock ? 9 : 7;
  }

  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 4 };
  }

  _watched() {
    const c = this._config;
    return [
      c.entity,
      c.temperature_entity,
      c.show_indoor && c.indoor_temperature_entity,
      c.show_indoor && c.indoor_humidity_entity,
      "sun.sun",
      ...Object.values(c.today || {}),
      ...Object.values(c.tomorrow || {}),
    ].filter((e) => typeof e === "string" && e);
  }

  _resubscribe() {
    if (!this._hass || !this._config || !this.isConnected) return;
    if (this._subscribedTo === this._config.entity && this._unsub) return;
    if (this._unsub) this._unsub.then((u) => u && u()).catch(() => {});
    this._subscribedTo = this._config.entity;
    this._unsub = this._hass.connection
      .subscribeMessage(
        (msg) => {
          this._daily = msg.forecast || [];
          this._render();
        },
        { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: this._config.entity }
      )
      .catch((err) => {
        console.warn("eink-weather-card: Tagesvorhersage nicht verfügbar", err);
        this._daily = [];
        this._unsub = null;
        return null;
      });
  }

  _state(entityId) {
    const s = entityId && this._hass?.states[entityId];
    return s && !BAD.includes(s.state) ? s.state : null;
  }

  _num(entityId) {
    const v = parseFloat(this._state(entityId));
    return isNaN(v) ? null : v;
  }

  // Wert aus Sensor, sonst aus Tagesvorhersage (index 0 = heute, 1 = morgen)
  _day(which, idx) {
    const cfg = this._config[which] || {};
    const fc = (this._daily || [])[idx] || {};
    const pick = (sensor, fallback) => {
      const v = this._num(sensor);
      return v !== null ? v : fallback ?? null;
    };
    return {
      max: pick(cfg.max, fc.temperature),
      min: pick(cfg.min, fc.templow),
      precipitation: pick(cfg.precipitation, fc.precipitation),
      condition: this._state(cfg.condition) || fc.condition || null,
    };
  }

  _isNight() {
    const sun = this._hass?.states["sun.sun"];
    return sun ? sun.state === "below_horizon" : false;
  }

  _icon(condition, night) {
    const custom = this._config.icon_map || {};
    if (custom[condition]) return custom[condition];
    if (night && ICONS_NIGHT[condition]) return ICONS_NIGHT[condition];
    return ICONS_DAY[condition] || null;
  }

  _fmt(v, digits) {
    if (v === null || v === undefined || isNaN(v)) return "–";
    return Number(v).toLocaleString(this._numberLocale(), { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  // Language of the Home Assistant user profile, e.g. "de" or "en"
  _lang() {
    const lang = this._hass?.locale?.language || this._hass?.language || "en";
    return String(lang).split("-")[0].toLowerCase();
  }

  _t(key) {
    return (TEXTS[this._lang()] || TEXTS.en)[key];
  }

  // Number format from the user profile (decimal comma or point); falls back to the language
  _numberLocale() {
    const fmt = this._hass?.locale?.number_format;
    if (fmt === "comma_decimal") return "en-US";
    if (fmt === "decimal_comma") return "de-DE";
    if (fmt === "space_comma") return "fr-FR";
    if (fmt === "none") return "en-US";
    if (fmt === "system") return undefined;
    return this._hass?.locale?.language || this._hass?.language || "en";
  }

  // Weekday and date in the user's language, e.g. "Dienstag 08.12.2026"
  _dateText() {
    const d = new Date();
    const lang = this._hass?.locale?.language || this._hass?.language || "en";
    try {
      const day = d.toLocaleDateString(lang, { weekday: "long" });
      const date = d.toLocaleDateString(lang, { day: "2-digit", month: "2-digit", year: "numeric" });
      return `${day} ${date}`;
    } catch (e) {
      return d.toLocaleDateString();
    }
  }

  _clockText() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  _esc(s) {
    return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  // Zahl aus Konfiguration (mit Standardwert) × Skalierung in px
  _px(key) {
    const v = Number(this._config[key]);
    const base = isNaN(v) ? DEFAULTS[key] : v;
    const scale = Number(this._config.scale) || 1;
    return `${Math.round(base * scale * 10) / 10}px`;
  }

  _block(label, d) {
    const icon = this._icon(d.condition, false);
    return `
      <div class="block">
        <ha-icon class="si" icon="mdi:thermometer-chevron-up"></ha-icon>
        <div class="val">${this._fmt(d.max, 0)} °C</div>
        ${icon ? `<ha-icon class="si" icon="${icon}"></ha-icon>` : `<span></span>`}
        <div class="txt">${this._esc(label)}</div>

        <ha-icon class="si" icon="mdi:thermometer-chevron-down"></ha-icon>
        <div class="val">${this._fmt(d.min, 0)} °C</div>
        <ha-icon class="si" icon="mdi:weather-pouring"></ha-icon>
        <div class="txt">${this._fmt(d.precipitation, 1)} mm</div>
      </div>`;
  }

  _layout() {
    return LAYOUTS.includes(this._config.layout) ? this._config.layout : "classic";
  }

  // Clock and date; at the top, or at the bottom in the compact layout
  _timeSection() {
    const c = this._config;
    return (
      (c.show_clock ? `<div class="clock">${this._clockText()}</div>` : "") +
      (c.show_date ? `<div class="date">${this._esc(this._dateText())}</div>` : "")
    );
  }

  _hero(st) {
    const c = this._config;
    const nowIcon = this._icon(st.state, this._isNight());
    const temp = c.temperature_entity ? this._num(c.temperature_entity) : st.attributes.temperature;
    return (
      (c.show_icon && nowIcon ? `<div class="big"><ha-icon icon="${nowIcon}"></ha-icon></div>` : "") +
      (c.show_temperature
        ? `<div class="now">
                 <ha-icon icon="mdi:thermometer"></ha-icon>
                 <div class="temp">${this._fmt(temp, this._decimals())} °C</div>
               </div>`
        : "")
    );
  }

  _blocks() {
    const c = this._config;
    return (
      (c.show_today ? this._block(c.label_today || this._t("today"), this._day("today", 0)) : "") +
      (c.show_tomorrow ? this._block(c.label_tomorrow || this._t("tomorrow"), this._day("tomorrow", 1)) : "")
    );
  }

  // Indoor row: temperature and humidity side by side
  _indoor() {
    const c = this._config;
    if (!c.show_indoor) return "";
    const items = [];
    if (c.indoor_temperature_entity) {
      items.push(`<div class="item"><ha-icon icon="mdi:home-thermometer-outline"></ha-icon>
        <span>${this._fmt(this._num(c.indoor_temperature_entity), this._decimals())} °C</span></div>`);
    }
    if (c.indoor_humidity_entity) {
      items.push(`<div class="item"><ha-icon icon="mdi:water-percent"></ha-icon>
        <span>${this._fmt(this._num(c.indoor_humidity_entity), 0)} %</span></div>`);
    }
    return items.length ? `<div class="indoor">${items.join("")}</div>` : "";
  }

  _decimals() {
    return Math.max(0, Math.min(2, parseInt(this._config.temperature_decimals, 10) || 0));
  }

  _body(st) {
    const layout = this._layout();
    const time = this._timeSection();
    const hero = this._hero(st);
    const blocks = this._blocks();
    const indoor = this._indoor();
    if (layout === "compact") {
      return `${hero ? `<div class="hero">${hero}</div>` : ""}${blocks}${indoor}${time}`;
    }
    if (layout === "wide") {
      const main =
        hero && blocks
          ? `<div class="main"><div class="hero">${hero}</div><div class="days">${blocks}</div></div>`
          : hero || blocks;
      return `${time}${main}${indoor}`;
    }
    return `${time}${hero}${blocks}${indoor}`;
  }

  _render() {
    if (!this._config) return;
    const c = this._config;
    const st = this._hass?.states[c.entity];
    if (!st) {
      this.shadowRoot.innerHTML = `<ha-card><div class="err">${this._esc(this._t("not_found").replace("{entity}", c.entity))}</div></ha-card>`;
      return;
    }
    const line = `${this._px("line_width")} solid #000`;

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        ha-card {
          background: #fff;
          color: #000;
          border: none;
          border-radius: 0;
          box-shadow: none;
          padding: ${this._px("card_padding")} ${this._px("card_padding")};
          font-family: Calibri, Carlito, var(--ha-font-family-body, Roboto, sans-serif);
          -webkit-font-smoothing: none;
        }
        ha-icon { color: #000; display: flex; }
        .clock { text-align: center; font-size: ${this._px("clock_size")}; line-height: 1; }
        .date { text-align: center; font-size: ${this._px("date_size")}; line-height: 1.2; }
        .big { display: flex; justify-content: center; }
        .big ha-icon { --mdc-icon-size: ${this._px("icon_size")}; }
        .now {
          display: flex; align-items: center; justify-content: center; gap: 0.15em;
          margin-bottom: ${this._px("temp_spacing")};
          font-size: ${this._px("temp_size")};
        }
        .now ha-icon { --mdc-icon-size: ${this._px("temp_icon_size")}; }
        .now .temp { line-height: 1; }
        .block {
          display: grid;
          grid-template-columns: auto auto auto 1fr;
          align-items: center;
          column-gap: ${this._px("column_gap")};
          row-gap: ${this._px("row_gap")};
          border-top: ${line};
          padding: ${this._px("block_padding")} 0.3em;
          font-size: ${this._px("block_font_size")};
        }
        .block .si { --mdc-icon-size: ${this._px("block_icon_size")}; }
        .block .val { text-align: right; min-width: ${this._px("value_width")}; }
        .block .txt { white-space: nowrap; }
        .indoor {
          display: grid; grid-template-columns: 1fr 1fr; align-items: center;
          border-top: ${line};
          padding: ${this._px("block_padding")} 0;
          font-size: ${this._px("indoor_size")}; line-height: 1;
        }
        .indoor .item { display: flex; align-items: center; justify-content: center; gap: 0.2em; }
        .indoor .item:only-child { grid-column: 1 / -1; }
        .indoor ha-icon { --mdc-icon-size: 1em; }
        /* compact: icon and temperature side by side, lines below the blocks, clock at the bottom */
        .compact .hero { display: grid; grid-template-columns: 1fr 1fr; align-items: center; }
        .compact .hero .now { margin-bottom: 0; }
        .compact .hero > :only-child { grid-column: 1 / -1; }
        .compact .block { border-top: none; border-bottom: ${line}; }
        .compact .indoor { border-top: none; }
        .compact .clock { margin-top: ${this._px("block_padding")}; }
        /* wide: icon and temperature left, today/tomorrow right */
        .wide .main { display: grid; grid-template-columns: auto 1fr; align-items: center; column-gap: ${this._px("column_gap")}; }
        .wide .hero { padding-right: ${this._px("column_gap")}; }
        .wide .hero .now { margin-bottom: 0; }
        .wide .days { border-left: ${line}; align-self: stretch; display: flex; flex-direction: column; justify-content: center; }
        .wide .days .block:first-child { border-top: none; }
        .wide .clock + .main, .wide .date + .main { margin-top: ${this._px("temp_spacing")}; }
        .err { padding: 16px; font-weight: 700; }
      </style>
      <ha-card class="${this._layout()}">
        ${this._body(st)}
      </ha-card>`;
  }
}

if (!customElements.get("eink-weather-card")) {
  customElements.define("eink-weather-card", EinkWeatherCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "eink-weather-card",
    name: "E-Ink Wetter",
    description: "Wetterkarte im Stil des Inkplate-Displays (Schwarz-Weiß)",
    preview: true,
  });
}
