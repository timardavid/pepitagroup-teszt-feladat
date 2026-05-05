# Fejlesztői dokumentáció

Ez a dokumentum leírja a projekt felépítését, a döntések indoklását, és mindent, ami ahhoz kell, hogy valaki folytathassa a munkát.

---

## Tartalom

1. [Projekt áttekintés](#1-projekt-áttekintés)
2. [Fájlstruktúra](#2-fájlstruktúra)
3. [Futtatás és fejlesztés](#3-futtatás-és-fejlesztés)
4. [SCSS architektúra](#4-scss-architektúra)
5. [Komponensek és döntések](#5-komponensek-és-döntések)
6. [JavaScript](#6-javascript)
7. [Reszponzív rendszer](#7-reszponzív-rendszer)
8. [Akadálymentesség (a11y)](#8-akadálymentesség-a11y)
9. [Amit szándékosan nem implementáltunk](#9-amit-szándékosan-nem-implementáltunk)
10. [Hogyan bővíthető](#10-hogyan-bővíthető)

---

## 1. Projekt áttekintés

A feladat egy múzeum mobilapplikáció három képernyőjének sitebuildingje volt egy Figma terv alapján:

| Oldal | Fájl | Leírás |
|---|---|---|
| Collections | `collections.html` | Gyűjtemény böngésző, keresővel és szűrőkkel |
| Plan Your Visit | `tickets.html` | Jegyvásárló felület árazással |
| Menu | (mindkét HTML-ben) | Offcanvas navigációs menü |

**Technológia:** Vanilla HTML5 + SCSS + JavaScript. Szándékosan nem használtunk semmilyen frameworköt (Bootstrap, Tailwind), mert a feladat SCSS tudást várt el, és a függőségmentes kód könnyebben fenntartható.

---

## 2. Fájlstruktúra

```
pepitagroup-teszt-feladat/
│
├── index.html (redirect)
│   ├── collections.html              # Collections oldal
├── tickets.html            # Plan Your Visit oldal
│
├── scss/
│   ├── variables.scss      # Design tokenek (kötelező a feladatban)
│   ├── mixins.scss         # Újrafelhasználható SCSS segédeszközök (kötelező)
│   ├── _base.scss          # Reset, alap body stílusok, toast
│   ├── _header.scss        # Sticky header, desktop navigáció
│   ├── _menu.scss          # Offcanvas menü (bal oldal, piros háttér)
│   ├── _collections.scss   # Collections oldal összes stílusa
│   ├── _tickets.scss       # Tickets oldal összes stílusa
│   └── main.scss           # Belépési pont – mindent importál @use-szal
│
├── css/
│   ├── main.css            # Lefordított CSS (ebből olvas a böngésző)
│   └── main.css.map        # Source map (fejlesztéshez, nincs gitignore-ban szándékosan)
│
├── js/
│   └── main.js             # Minden JS egy fájlban, IIFE-be csomagolva
│
├── images/                 # Helyi képek helye (jelenleg üres, Unsplash/picsum linkek)
│
├── package.json            # npm scriptek a sass fordításhoz
├── .gitignore
├── README.md               # Rövid technikai összefoglaló
└── DOCS.md                 # Ez a fájl
```

---

## 3. Futtatás és fejlesztés

### Előfeltételek
- Node.js (bármelyik LTS verzió)
- npm

### Telepítés
```bash
npm install
```

### SCSS fordítás fejlesztés közben (file watch)
```bash
npm run watch
```
Ez figyeli a `scss/` mappát, és minden mentésnél automatikusan újrafordítja a `css/main.css` fájlt.

### Egyszeri fordítás
```bash
npm run sass
```

### Production build (tömörített, source map nélkül)
```bash
npm run build
```

### Böngészőben megnyitás
Az oldalak **nem igényelnek webszervert** – közvetlenül megnyithatók böngészőben:
- `collections.html` → Collections oldal
- `tickets.html` → Tickets oldal

Ha mégis szerver kell (pl. fetch hívások miatt a jövőben), a VS Code **Live Server** extensionja elegendő.

---

## 4. SCSS architektúra

### Miért `@use` és nem `@import`?

Az `@import` elavult és 2024-től eltávolítják a Dart Sass-ból. A `@use` modulrendszer:
- Megakadályozza a névtér-ütközéseket
- Explicit teszi, hogy melyik fájlból jön valami
- Gyorsabb fordítást eredményez

Minden parciális fájl (`_base.scss`, stb.) a saját `@use 'variables' as *` és `@use 'mixins' as *` sorával hozza be, amire szüksége van.

### `variables.scss` – Design tokenek

Minden szín, méret, spacing, breakpoint egyetlen helyen van definiálva. Ha a brand megváltozik, elég egyetlen fájlban módosítani.

```scss
$color-primary: #E8472A;  // piros – gombok, aktív állapotok, menü háttér
$color-success: #27AE60;  // zöld – sikeres visszajelzés (toast)
$breakpoint-md: 768px;    // tablet határ
```

### `mixins.scss` – Újrafelhasználható blokkok

| Mixin | Hol van használva | Miért |
|---|---|---|
| `respond-to($bp)` | Mindenhol | Egységes breakpoint kezelés |
| `container` | Header, hero, layout | Konzisztens max-width + padding |
| `btn-primary` | Tickets CTA gomb | Egységes gomb stílus és állapotok |
| `focus-ring` | Minden interaktív elem | Akadálymentesség |
| `shadow-sm/md/lg` | Kártyák, summary card | Konzisztens árnyék rendszer |

---

## 5. Komponensek és döntések

### Header

A header `position: sticky` – görgetéskor fenn marad. Mobilon a lap neve (`Collections`, `Plan Your Visit`) középen jelenik meg, desktopra ez eltűnik és helyette nav linkek jönnek elő. Ez azért van, mert desktopra a navigáció látható, felesleges lenne a duplikálás.

A hamburger gomb az `aria-expanded` attribútumot kezeli – képernyőolvasók tudják, hogy a menü nyitva van-e.

### Offcanvas menü

- **Balról** csúszik be – így van a Figma tervben
- **Piros háttér** (`$color-primary`) – így van a Figma tervben
- Az `inert` HTML attribútum megakadályozza, hogy a zárt menübe Tab-bal be lehessen navigálni (accessibility requirement)
- ESC gombra bezáródik
- Az overlay-re kattintva bezáródik
- Bezáráskor a fókusz visszakerül a hamburger gombra (nem veszik el)

### Collections oldal – kétoszlopos layout desktopra

```
┌──────────────────────────────────────┐
│  Hero keresősáv (teljes szélesség)   │
├─────────┬────────────────────────────┤
│ Sidebar │  Meta sor (darabszám/sort) │
│ Szűrők  │  2→3→4 oszlopos grid      │
│ (sticky)│                            │
└─────────┴────────────────────────────┘
```

- **Mobilon**: vízszintesen görgethető "chip" gombok a szűrőkhöz
- **Desktopra** (992px+): sidebar veszi át a chip gombok szerepét, a chipek elrejtődnek
- A két szűrő (chip + sidebar) **független** egymástól – ha szükség van arra, hogy szinkronban legyenek, a JS-ben össze kell kötni őket

### Kártya hover interakció

Hoverre a kártya felemelkedik (`translateY(-4px)`) és a kép kicsit nagyít (`scale(1.06)`). Egy gradient overlay "View collection" felirattal jelenik meg. Ez desktop-specifikus UX – mobilon érintés nem vált ki hovert.

### Tickets oldal – sticky összesítő desktopra

```
┌─────────────────────────┬──────────────┐
│  Jegy típusok           │ Order Summary│
│  (scrollozható)         │ (sticky)     │
│                         │              │
│                         │ Total: $X.XX │
│                         │ [Continue]   │
└─────────────────────────┴──────────────┘
```

Az összesítő kártya `position: sticky` a jobb oldalon – görgetés közben is mindig látható marad. Ez egy bevett e-commerce pattern (pl. Airbnb, Booking.com).

### Toast visszajelzés

- **Zöld** (`$color-success`): jegy hozzáadva
- **Piros** (`$color-primary`): jegy elvéve

A toast `position: fixed` és `aria-live="polite"` attribútummal rendelkezik – képernyőolvasók felolvassák az üzenetet.

---

## 6. JavaScript

Az összes JS egyetlen fájlban van (`js/main.js`), IIFE-be (`Immediately Invoked Function Expression`) csomagolva. Ez megakadályozza a globális namespace szennyezést.

Frameworköt szándékosan nem használtunk – a feladat JS tudást, nem React/Vue tudást vár el.

### Főbb modulok

| Modul | Funkció |
|---|---|
| Toast | `showToast(msg, type)` – típus alapján színes visszajelzés |
| Offcanvas menu | Nyitás/zárás, overlay kattintás, ESC, fókusz kezelés, `inert` |
| Filter chips | Aktív chip váltása (Collections oldal, mobil) |
| Sidebar filters | Aktív szűrő váltása (Collections oldal, desktop) |
| Date tabs | Aktív tab váltása (Tickets oldal) |
| Ticket counter | Mennyiség +/-, min=0, max=20, decrease gomb disabled ha 0 |
| Order summary | Subtotal, booking fee (5%), total valós idejű számítás |

### Árlogika (Tickets)

```javascript
PRICES = { adult: 25, senior: 18, student: 12, child: 0 }
BOOKING_RATE = 0.05

subtotal = összegzés(quantities[k] * PRICES[k])
fee = subtotal > 0 ? round(subtotal * 0.05, 2) : 0
total = subtotal + fee
```

A "Continue to Payment" gomb `disabled` amíg `subtotal === 0`.

---

## 7. Reszponzív rendszer

Mobile-first megközelítés: az alap stílusok mobilra szólnak, a media query-k szélesítik.

| Breakpoint | CSS pixel | Érintett eszközök |
|---|---|---|
| Alap (nincs query) | 0–575px | iPhone SE (375px), iPhone 14/15 (390–393px), Samsung S22/S23 (360–393px) |
| `sm` – 576px+ | 576–767px | Nagyobb Androidok, iPhone Plus modellek landscape |
| `md` – 768px+ | 768–991px | iPad mini, telefonok landscape |
| `lg` – 992px+ | 992–1199px | iPad Air, kis laptop → kétoszlopos layout bekapcsol |
| `xl` – 1200px+ | 1200px+ | Desktop, nagy laptop → 4 oszlopos grid |

**Fontos:** `html { overflow-x: clip }` megakadályoz minden vízszintes scrollt, anélkül hogy a `position: sticky` működését törné (a `overflow: hidden` ezt tenné).

---

## 8. Akadálymentesség (a11y)

| Megoldás | Miért |
|---|---|
| `aria-hidden`, `aria-expanded`, `aria-label` | Képernyőolvasók számára |
| `inert` attribútum a zárt menün | Tab billentyűvel nem lehet a zárt menübe navigálni |
| `aria-live="polite"` a toastokon | Képernyőolvasó felolvassa a visszajelzést |
| `aria-live="polite"` a qty értékeken | Képernyőolvasó jelzi a mennyiség változását |
| `aria-disabled` a checkout gombon | Nem elég a `disabled`, az `aria-disabled` is kell |
| `focus-visible` minden interaktív elemen | Billentyűzettel navigálók számára látható fókuszjelzés |
| `role="search"`, `role="tablist"`, `role="tab"` | Szemantikus szerepek |
| Képeken `alt` szöveg, ikonokon `aria-hidden="true"` | Képek leírása, dekoratív elemek elrejtése |

---

## 9. Amit szándékosan nem implementáltunk

| Hiányzó funkció | Indok |
|---|---|
| Valódi keresés / szűrés | Nincs backend; a feladat sitebuildingről szólt, nem alkalmazásfejlesztésről |
| "Other Date" datepicker | Interaktív dátumválasztó önálló komponens, nem volt a feladatban |
| Fizetési oldal | A `Continue to Payment` gomb előkészítve, de a payment flow nem volt a scope-ban |
| Képek helyi fájlból | Picsum.photos placeholder képeket használunk; production-ban CMS/CDN képek kerülnek ide |
| Footer | Nem szerepelt a Figma tervben |

---

## 10. Hogyan bővíthető

### Új oldal hozzáadása

1. Másolj le `collections.html`-t vagy `tickets.html`-t
2. Hozz létre `scss/_ujoldal.scss` fájlt
3. Add hozzá a `main.scss`-be: `@use 'ujoldal';`
4. Fordítsd le: `npm run sass`
5. Frissítsd mindkét HTML-ben a navigációs linkeket és az aktív állapotokat

### Új változó hozzáadása

Csak a `variables.scss`-be kerüljön. Utána bármelyik parciális fájlból elérhető a `@use 'variables' as *` után.

### Új mixin hozzáadása

Csak a `mixins.scss`-be kerüljön. Minta:

```scss
@mixin valami-uj {
  // stílusok
}
```

Használat bármelyik parciális fájlból:
```scss
@use 'mixins' as *;

.elem {
  @include valami-uj;
}
```

### Képek cseréje valódi fotókra

Az összes `<img>` elemben a `src` attribútumban `picsum.photos` URL-ek vannak. Ezeket kell lecserélni CMS-ből jövő URL-ekre vagy helyi fájlokra (`images/` mappába).

---

*Dokumentáció írva: 2026. május · Timár Dávid*
