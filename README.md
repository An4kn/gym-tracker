*Wersja polska: [README.pl.md](README.pl.md)*

# Gym Tracker

A lightweight, personal mobile workout tracker built on **Google Sheets** (as a free cloud database) and **Google Apps Script** (as a thumb-friendly web UI).

Runs directly in a mobile browser with no App Store installs and no subscriptions. Your workout split (e.g. Full Body, Upper/Lower, PPL) lives in the `Plan` tab — updating your exercises later automatically updates the mobile UI without losing any historical logs in `Dziennik`.

> Note: The mobile UI labels and Google Sheets tab names (`Plan`, `Dziennik`, `Podgląd`, `Postęp`) are currently in Polish, and can be easily translated in `apps-script/Index.html` and `apps-script/Kod.gs`.

## Preview

### Mobile App
<img src="docs/app-screenshot.png" alt="Gym Tracker - mobile view" width="320" />

### Google Sheets (`Dziennik` tab)
![Gym Tracker - Google Sheets view](docs/sheets-screenshot.png)

## Features

- Loads your current workout plan dynamically from the `Plan` tab
- Auto-fills weight and reps from your previous session
- Large `− / +` thumb steppers plus direct numeric input for custom weights
- Optional `RIR` (Reps in Reserve) selector and one-tap undo for the last logged set
- Optional rest timer (`60s` / `90s` / `2m` presets)
- Automatic volume (tonnage) and estimated `1RM` (Epley formula) calculation in Sheets

## Project Structure

```text
gym-tracker/
├── apps-script/
│   ├── Kod.gs                         # Apps Script backend (plan loader, set logging & undo)
│   └── Index.html                     # Mobile frontend (HTML/CSS/JS)
├── template/
│   └── gym-tracker-template.xlsx      # Ready-to-import spreadsheet template (4 tabs, formulas, charts)
├── docs/
│   ├── app-screenshot.png             # Mobile UI screenshot
│   └── sheets-screenshot.png          # Google Sheets view screenshot
├── .gitignore
├── README.md                          # Documentation (EN)
└── README.pl.md                       # Documentation (PL)
```

## Google Sheets Structure

The spreadsheet uses 4 tabs:

1. **`Plan`** — your active workout plan (source of truth for the mobile app):
   `Dzień` | `Lp.` | `Ćwiczenie` | `Serie (cel)` | `Powtórzenia (cel)` | `Skok (kg)`
2. **`Dziennik`** — append-only log of all completed sets:
   `Data` | `Godzina` | `Dzień` | `Ćwiczenie` | `Seria` | `Ciężar (kg)` | `Powtórzenia` | `RIR` | `Tonaż (kg)` | `Szac. 1RM (kg)`
3. **`Podgląd`** — summary view showing the latest workout date, last set, and personal record per exercise.
4. **`Postęp`** — overall stats, PR table, and progression charts for any selected exercise.

### Auto-calculated Columns in `Dziennik`

Placed in the header row (`I1` and `J1`) so newly appended rows calculate automatically *(semicolon syntax for `pl_PL` locale; replace `;` with `,` for `en_US`)*:

```text
I1: =VSTACK("Tonaż (kg)"; ARRAYFORMULA(IF(G2:G=""; ""; IF(F2:F=""; 0; F2:F*G2:G))))
J1: =VSTACK("Szac. 1RM (kg)"; ARRAYFORMULA(IF((F2:F="")+(G2:G="")+(F2:F=0); ""; ROUND(F2:F*(1+G2:G/30); 1))))
```

## Setup & Deployment

### 1. Create the Google Sheet

**Option A — quick start from the `.xlsx` template (recommended):**
1. Download [`template/gym-tracker-template.xlsx`](template/gym-tracker-template.xlsx) from this repository.
2. Upload it to [Google Drive](https://drive.google.com/) and open it with Google Sheets.
3. Click **File → Save as Google Sheets** — all 4 tabs (`Plan`, `Dziennik`, `Podgląd`, `Postęp`), sample exercises, dropdown validations, formulas, and charts are ready to go.
4. Customize the exercises in the `Plan` tab to match your routine.

**Option B — create manually from scratch:**
Create a new spreadsheet at [sheets.google.com](https://sheets.google.com/) and add the `Plan`, `Dziennik`, `Podgląd`, and `Postęp` tabs using the headers and formulas above.

### 2. Add the Apps Script Code
1. Inside your Google Sheet, open **Extensions → Apps Script** (easiest on desktop).
2. Paste the contents of [`apps-script/Kod.gs`](apps-script/Kod.gs) into `Code.gs` / `Kod.gs`.
   *(If you create a standalone project at [script.google.com](https://script.google.com/) instead, set your spreadsheet ID in `SPREADSHEET_ID`.)*
3. Click **`+` → HTML**, name the new file **`Index`** (without `.html`), and paste [`apps-script/Index.html`](apps-script/Index.html).
4. Save the project (`Ctrl+S` / `Cmd+S`).

### 3. Deploy as a Web App
1. Click **Deploy → New deployment**.
2. Select type: **Web app**.
3. Set **Execute as:** `Me` and **Who has access:** `Only myself` *(or `Anyone` if you run into multi-account cookie issues on iOS Safari)*.
4. Click **Deploy**, complete the one-time Google authorization, and copy the generated `/exec` URL.

### 4. Add to Home Screen
- **iPhone (Safari / Chrome):** open the URL → **Share** → **Add to Home Screen**.
- **Android (Chrome):** open the URL → menu `⋮` → **Add to Home screen**.

> iOS note: if Safari shows *"Sorry, unable to open the file at this time"* when multiple Google accounts are signed in, open the link in Chrome on iOS and add the home screen shortcut from there.
