# TimeLuxe Book — TIME LUX V2 Flagship Atelier (FR / EN)

> **Status / Statut:** Local Preview V2 (`TIME-LUX-preview`). GitHub branch `main` is **UNTOUCHED / INCHANGÉE** pending explicit owner approval.
> **Last Sync:** 2027-01-02

## Chapter 01 — V2 Flagship Vision & Design
- **Palette:** Obsidian Black (`#070706`), Geneva Night (`#0e0d0b`), Champagne Gold (`#c9a96e`), Editorial Ivory (`#f6f3ec`).
- **Typography:** `Playfair Display` + `DM Sans`.
- **Languages:** Full Bilingual **FR / EN** switching + AI Advisor understanding **FR, EN, and Arabic** prompts.
- **Currency:** EUR (`€`) primary pricing.

## Chapter 02 — Catalog Status (60 Watches · 60 Real Photos)
- **Total Watches:** **60** across **16** maisons.
- **Watches with verified HTTP 200 real photos:** **60 / 60** *(zero text-only cards)*.
- **Total verified real image URLs:** **91** across **52 CSP-allowlisted HTTPS origins**.
- **Verified Checkout (Supabase server-validated):** IDs **3, 4, 5**.
- **Private Quote / Reservation Cart:** ALL **57** remaining watches (separate cart subtotal & inquiry form — zero backend bypass).

## Chapter 03 — Universal 10-View Atelier (ALL 60 Watches)
Every single watch opens inside a full-screen dark obsidian theater featuring **10 interactive inspection views** (`600 total interactive views`):
- Verified real photograph(s) for that exact reference
- Optical Macro Zooms: Dial Macro, Bezel & Crown, Lugs & Finish, 6 o'clock Detail
- Lighting Studies: Nocturnal Lume, Museum Chiaroscuro Spotlight, Monochrome Archive Plate
- Architectural Blueprint HUD (displaying real case mm, water resistance, reference & power reserve)
- Live Calibre Visualizer (oscillating 4 Hz / 28,800 vph Swiss balance wheel SVG)
- Plus ×2.4 optical hover loupe, swipe gestures, and keyboard `←` / `→` / `Escape` navigation.

## Chapter 04 — Private AI Watch Advisor (`ai-advisor.js`)
- Runs **100% locally** in the browser (zero API keys, zero personal data sent anywhere).
- Parses **French, English, and Arabic** free-text queries (brands, EUR budgets, diving/sport/dress/GMT/tourbillon/gold/titanium/blue/green/moonphase/checkout availability).
- Combines with guided dropdowns (Universe, EUR Budget, Occasion) and quick prompt chips.
- Returns **Top 4 matches** with real photos, animated match %, transparent bilingual reasons, Atelier 10, and `+ Cart`.

## Chapter 05 — Rich Interactive Features
- Live **Geneva Atelier Clock** (`Europe/Zurich`).
- Ambient gold bokeh `<canvas>` + rotating Hero Watch Carousel + sweeping Swiss seconds hand.
- Custom subtle golden cursor halo (desktop fine pointer only).
- **Hover second-angle crossfade** on cards with 2+ real photos.
- **Side-by-Side Watch Comparator** (up to 3 watches).
- **Favorites Vault** (`♥`) + **Grid / Compact** view toggle + **Interactive Horology Timeline** (`1904 → 2020+`).

## Chapter 06 — Security Blueprint (Zero-Trust / Strict CSP)
- **52 exact verified HTTPS `img-src` origins** synced between `index.html` and `_headers`.
- **Zero `'unsafe-inline'`** in `script-src` and `style-src`.
- **Zero `innerHTML` / `insertAdjacentHTML`** across `app.js` and `ai-advisor.js`.
- `safeUrl()` validator + `referrerpolicy="no-referrer"` on external images + `rel="noopener noreferrer"` on external links.
- Hardened `supabase/functions/create-order/index.ts` (salted **HMAC-SHA256** IP hash + Turnstile + control-char guard) & migration `202612310007_rate_limit_cleanup_and_controls.sql` (TTL cleanup).
- Strict cart split preserving server-side price validation.

## Chapter 07 — Complete Registry (60 Watches)

| ID | Maison | Model | Reference | Category | Price (EUR) | Type | Orderable | Real Photos |
|---:|---|---|---|---|---|---|---|---:|
| 1 | Rolex | Submariner Date | `126610LN` | Sport | 11 200 € | estimate | false | 4 |
| 2 | Patek Philippe | Nautilus | `5811/1G-001` | Prestige | 72 000 € | estimate | false | 2 |
| 3 | Audemars Piguet | Royal Oak Selfwinding | `15510ST.OO.1320ST.06` | Prestige | 29 400 € | verified | true | 2 |
| 4 | IWC Schaffhausen | Portugieser Chronograph | `IW371605` | Classique | 9 400 € | verified | true | 1 |
| 5 | Breitling | Navitimer B01 Chronograph 43 | `AB0138211B1A1` | Sport | 9 850 € | verified | true | 2 |
| 6 | Longines | Spirit Zulu Time | `L3.812.4.63.6` | Classique | 3 400 € | estimate | false | 1 |
| 7 | Rolex | GMT-Master II | `126710GRNR` | Sport | 11 800 € | estimate | false | 1 |
| 8 | Rolex | Cosmograph Daytona | `126500LN` | Sport | 15 500 € | estimate | false | 2 |
| 9 | Rolex | Explorer II | `226570` | Sport | 11 200 € | estimate | false | 1 |
| 10 | Rolex | Air-King | `126900` | Classique | 8 200 € | estimate | false | 2 |
| 11 | Rolex | Sea-Dweller | `126600` | Sport | 14 500 € | estimate | false | 2 |
| 12 | Rolex | Yacht-Master 40 | `126622` | Prestige | 14 500 € | estimate | false | 2 |
| 13 | Rolex | Datejust 41 | `126334` | Classique | 12 200 € | estimate | false | 2 |
| 14 | Patek Philippe | Aquanaut | `5168G-001` | Prestige | 49 000 € | estimate | false | 2 |
| 15 | Patek Philippe | Calatrava | `5227J-001` | Classique | 36 000 € | estimate | false | 2 |
| 16 | Audemars Piguet | Code 11.59 Selfwinding | `15210BC.OO.A002KB.01` | Prestige | 39 000 € | estimate | false | 1 |
| 17 | IWC Schaffhausen | Portugieser Automatic 42 | `IW501701` | Classique | 14 500 € | estimate | false | 2 |
| 18 | Longines | Spirit Zulu Time 39 mm | `L3.802.4.63.6` | Classique | 3 200 € | estimate | false | 1 |
| 19 | Longines | HydroConquest GMT | `L3.890.4.56.6` | Sport | 3 000 € | estimate | false | 2 |
| 20 | Omega | Speedmaster Moonwatch Professional | `310.30.42.50.01.002` | Sport | 7 800 € | estimate | false | 1 |
| 21 | Omega | Seamaster Diver 300M | `210.30.42.20.03.001` | Sport | 6 500 € | estimate | false | 2 |
| 22 | Cartier | Tank Must Large | `WSTA0136` | Classique | 3 900 € | estimate | false | 2 |
| 23 | Cartier | Santos de Cartier Medium | `WSSA0029` | Prestige | 7 500 € | estimate | false | 2 |
| 24 | Jaeger-LeCoultre | Reverso Classic Monoface | `Q2602540` | Classique | 7 200 € | estimate | false | 2 |
| 25 | Tudor | Black Bay 58 | `M79030B-0001` | Sport | 4 300 € | estimate | false | 2 |
| 26 | Rolex | GMT-Master II « Sprite » | `126720VTNR` | Prestige | Sur demande / On request | request | false | 3 |
| 27 | Rolex | GMT-Master II « Pepsi » | `126710BLRO` | Prestige | Sur demande / On request | request | false | 2 |
| 28 | Patek Philippe | Grandmaster Chime | `6300G-010` | Haute horlogerie | Sur demande / On request | complication | false | 1 |
| 29 | Richard Mille | RM 11-03 McLaren | `RM 11-03` | Haute horlogerie | Sur demande / On request | complication | false | 2 |
| 30 | Jacob & Co. | Astronomia Tourbillon | `AT100.40.AC.SD.A` | Haute horlogerie | Sur demande / On request | complication | false | 2 |
| 31 | Richard Mille | RM 035 Rafael Nadal | `RM 035` | Haute horlogerie | 245 000 € | estimate | false | 1 |
| 32 | Richard Mille | RM 67-02 Automatic Extra Flat | `RM 67-02` | Haute horlogerie | 295 000 € | estimate | false | 1 |
| 33 | Richard Mille | RM 055 Bubba Watson | `RM 055` | Haute horlogerie | 320 000 € | estimate | false | 1 |
| 34 | Jacob & Co. | Bugatti Chiron Tourbillon | `BU200.40.AE.AA.ABALA` | Haute horlogerie | Sur demande / On request | complication | false | 1 |
| 35 | Jacob & Co. | Casino Tourbillon | `CA100.40.AA.AA.A` | Haute horlogerie | Sur demande / On request | complication | false | 1 |
| 36 | Jacob & Co. | Billionaire III | `BL120.30.BD.BD.A` | Haute horlogerie | Sur demande / On request | complication | false | 1 |
| 37 | Patek Philippe | World Time | `5230P-001` | Haute horlogerie | 68 500 € | estimate | false | 1 |
| 38 | Patek Philippe | Perpetual Calendar Chronograph | `5270P-014` | Haute horlogerie | 215 000 € | estimate | false | 1 |
| 39 | Audemars Piguet | Royal Oak « Jumbo » Extra-Thin | `16202ST.OO.1240ST.02` | Prestige | 36 500 € | estimate | false | 1 |
| 40 | Audemars Piguet | Royal Oak Perpetual Calendar | `26574OR.OO.1220OR.03` | Haute horlogerie | 118 000 € | estimate | false | 1 |
| 41 | Audemars Piguet | Royal Oak Chronograph 41 | `26240ST.OO.1320ST.05` | Sport | 42 000 € | estimate | false | 1 |
| 42 | Vacheron Constantin | Overseas Dual Time | `7920V/210A-B334` | Prestige | 31 500 € | estimate | false | 1 |
| 43 | Vacheron Constantin | Patrimony Manual-Winding | `81180/000R-H018` | Classique | 26 800 € | estimate | false | 1 |
| 44 | Vacheron Constantin | Historiques 222 | `4200H/222J-B935` | Prestige | 78 000 € | estimate | false | 1 |
| 45 | Vacheron Constantin | Traditionnelle Tourbillon | `6000T/000P-H025` | Haute horlogerie | Sur demande / On request | complication | false | 1 |
| 46 | A. Lange & Söhne | Lange 1 | `191.039` | Prestige | 48 500 € | estimate | false | 1 |
| 47 | A. Lange & Söhne | Datograph Up/Down | `405.035` | Haute horlogerie | 115 000 € | estimate | false | 1 |
| 48 | A. Lange & Söhne | Zeitwerk Date | `148.038` | Haute horlogerie | 128 000 € | estimate | false | 1 |
| 49 | Breguet | Classique Tourbillon Extra-Plat | `5367PT/2Y/9WU` | Haute horlogerie | 186 000 € | estimate | false | 1 |
| 50 | Breguet | Marine Chronographe 5527 | `5527TI/G2/TW0` | Sport | 26 400 € | estimate | false | 1 |
| 51 | Jaeger-LeCoultre | Master Ultra Thin Moon | `Q1368430` | Classique | 14 200 € | estimate | false | 2 |
| 52 | Jaeger-LeCoultre | Polaris Perpetual Calendar | `Q9088180` | Sport | 37 500 € | estimate | false | 2 |
| 53 | Blancpain | Fifty Fathoms Automatique | `5015-1130-52A` | Sport | 18 400 € | estimate | false | 1 |
| 54 | Blancpain | Villeret Quantième Complet | `6654-1127-55B` | Classique | 16 900 € | estimate | false | 2 |
| 55 | Cartier | Ballon Bleu de Cartier 42 | `WSBB0049` | Classique | 8 300 € | estimate | false | 1 |
| 56 | Cartier | Pasha de Cartier Chronograph | `WSPA0018` | Prestige | 11 400 € | estimate | false | 1 |
| 57 | Omega | Seamaster Aqua Terra 150M | `220.10.41.21.03.004` | Classique | 7 100 € | estimate | false | 2 |
| 58 | Omega | Constellation Globemaster | `130.30.39.21.03.001` | Classique | 8 600 € | estimate | false | 1 |
| 59 | IWC Schaffhausen | Big Pilot’s Watch 43 | `IW329301` | Sport | 9 700 € | estimate | false | 2 |
| 60 | Tudor | Pelagos 39 | `M25407N-0001` | Sport | 4 950 € | estimate | false | 2 |

## Chapter 08 — V2 Changelog vs `main`
- **Fixed text-only watch cards:** 32 watches upgraded to verified HTTP 200 real photographs (**60/60 real photos**).
- **Universal 10-View Atelier:** Upgraded every single watch (not just 1 concept piece!) with full animated dark obsidian theater + optical loupe + 10 inspection modes + live 4 Hz balance wheel.
- **Full Cart Support:** Enabled adding all 60 watches with strict security split (Verified Checkout vs Private Quote Cart).
- **Added Private AI Watch Advisor** (EN/FR/AR prompt understanding + match scoring).
- **Added Comparator (3 watches), Favorites Vault, Horology Timeline, Live Geneva Clock, Gold Particle Canvas, Dual Marquee, Hero Watch Carousel, and Custom Gold Cursor.**
- **GitHub `main`:** **UNTOUCHED** awaiting user approval.
