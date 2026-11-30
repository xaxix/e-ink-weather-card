"""Generate icon and logo SVGs for the E-Ink weather card (light and dark variant).

Run from this folder: python3 make_icons.py
Render PNGs with render_svg.js from the repo-docs skill.
"""

FONT = "DejaVu Sans, Roboto, Arial, sans-serif"


def colors(dark):
    """Ink and paper colours; the dark variant swaps them like an inverted e-ink panel."""
    if dark:
        return {"ink": "#F2F2F2", "paper": "#1C1C1C", "soft": "#9E9E9E"}
    return {"ink": "#111111", "paper": "#FFFFFF", "soft": "#6B6B6B"}


def body(dark=False):
    """E-ink panel with a moon-and-cloud symbol, divider and temperature line."""
    c = colors(dark)
    return f"""
  <!-- e-ink panel -->
  <rect x="18" y="18" width="220" height="220" rx="26" fill="{c['paper']}" stroke="{c['ink']}" stroke-width="12"/>
  <!-- moon behind the cloud -->
  <mask id="moon">
    <rect width="256" height="256" fill="#000"/>
    <circle cx="170" cy="74" r="38" fill="#fff"/>
    <circle cx="150" cy="56" r="34" fill="#000"/>
  </mask>
  <rect width="256" height="256" fill="{c['ink']}" mask="url(#moon)"/>
  <!-- cloud -->
  <path d="M74 140 H164 A24 24 0 0 0 164 92 A36 36 0 0 0 96 100 A20 20 0 0 0 74 140 Z"
        fill="{c['paper']}" stroke="{c['ink']}" stroke-width="11" stroke-linejoin="round"/>
  <!-- divider -->
  <line x1="44" y1="164" x2="212" y2="164" stroke="{c['ink']}" stroke-width="6" stroke-linecap="round"/>
  <!-- thermometer -->
  <rect x="62" y="178" width="12" height="28" rx="6" fill="{c['ink']}"/>
  <circle cx="68" cy="208" r="11" fill="{c['ink']}"/>
  <!-- temperature -->
  <text x="148" y="216" text-anchor="middle" font-family="{FONT}" font-size="40" fill="{c['ink']}">2,0 °C</text>"""


def icon(dark=False):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">{body(dark)}\n</svg>\n'


def logo(dark=False):
    c = colors(dark)
    # Paper background keeps the logo readable on dark pages (e.g. HACS in dark mode)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 256" width="820" height="256">
  <rect width="820" height="256" rx="28" fill="{c['paper']}"/>
  <g>{body(dark)}
  </g>
  <text x="282" y="118" font-family="{FONT}" font-weight="700" font-size="68" fill="{c['ink']}">E-Ink Wetter</text>
  <text x="282" y="192" font-family="{FONT}" font-weight="400" font-size="68" fill="{c['soft']}">Karte</text>
</svg>
"""


FILES = {
    "icon.svg": icon(),
    "dark_icon.svg": icon(True),
    "logo.svg": logo(),
    "dark_logo.svg": logo(True),
}

if __name__ == "__main__":
    for name, content in FILES.items():
        with open(name, "w", encoding="utf-8") as handle:
            handle.write(content)
