*English version: [README.md](README.md)*

# Gym Tracker

Prywatny dziennik treningowy na telefon oparty o **Google Sheets** (baza danych w chmurze) oraz **Google Apps Script** (mobilny interfejs z dużymi przyciskami).

Działa w przeglądarce bez instalowania aplikacji ze sklepu i bez abonamentów. Plan treningowy (np. FBW, Góra/Dół, PPL) definiuje się w zakładce `Plan` — jego zmiana w przyszłości aktualizuje aplikację automatycznie bez utraty historii z `Dziennika`.

## Podgląd

### Aplikacja mobilna
<img src="docs/app-screenshot.png" alt="Gym Tracker - widok mobilny" width="320" />

### Arkusz Google Sheets (`Dziennik`)
![Gym Tracker - widok Google Sheets](docs/sheets-screenshot.png)

## Funkcje

- Odczyt aktualnego planu treningowego na żywo z zakładki `Plan`
- Automatyczne podpowiadanie ciężaru i powtórzeń z poprzedniego treningu
- Przyciski `− / +` pod obsługę kciukiem oraz możliwość ręcznego wpisania dowolnej liczby kg
- Opcjonalne pole `RIR` (zapas powtórzeń) oraz cofanie ostatnio zapisanej serii
- Opcjonalny stoper przerwy (`60s` / `90s` / `2m`)
- Automatyczne liczenie tonażu oraz szacowanego `1RM` (wzór Epleya) w arkuszu

## Struktura projektu

```text
gym-tracker/
├── apps-script/
│   ├── Kod.gs                         # Backend Apps Script (odczyt planu, zapis i cofanie serii)
│   └── Index.html                     # Frontend mobilny (HTML/CSS/JS)
├── template/
│   └── gym-tracker-template.xlsx      # Gotowy szablon arkusza (4 zakładki, formuły, wykresy)
├── docs/
│   ├── app-screenshot.png             # Zrzut ekranu aplikacji mobilnej
│   └── sheets-screenshot.png          # Zrzut ekranu arkusza Google Sheets
├── .gitignore
├── README.md                          # Dokumentacja (EN)
└── README.pl.md                       # Dokumentacja (PL)
```

## Struktura arkusza Google Sheets

Arkusz korzysta z 4 zakładek:

1. **`Plan`** — aktualny plan treningowy (źródło danych dla aplikacji):
   `Dzień` | `Lp.` | `Ćwiczenie` | `Serie (cel)` | `Powtórzenia (cel)` | `Skok (kg)`
2. **`Dziennik`** — baza wszystkich zapisanych serii:
   `Data` | `Godzina` | `Dzień` | `Ćwiczenie` | `Seria` | `Ciężar (kg)` | `Powtórzenia` | `RIR` | `Tonaż (kg)` | `Szac. 1RM (kg)`
3. **`Podgląd`** — tabela z ostatnią datą, ostatnim wynikiem i rekordem ciężaru dla każdego ćwiczenia z `Plan`.
4. **`Postęp`** — statystyki ogólne, zestawienie rekordów oraz wykres postępu dla wybranego ćwiczenia.

### Formuły automatyczne w `Dziennik` (locale `pl_PL`)

Wklejone w wierszu nagłówkowym (`I1` i `J1`), dzięki czemu nowe wiersze dopisywane z aplikacji liczą się same:

```text
I1: =VSTACK("Tonaż (kg)"; ARRAYFORMULA(IF(G2:G=""; ""; IF(F2:F=""; 0; F2:F*G2:G))))
J1: =VSTACK("Szac. 1RM (kg)"; ARRAYFORMULA(IF((F2:F="")+(G2:G="")+(F2:F=0); ""; ROUND(F2:F*(1+G2:G/30); 1))))
```

## Instalacja i wdrożenie

### 1. Utwórz arkusz Google Sheets

**Opcja A — szybki start z gotowego szablonu `.xlsx` (zalecane):**
1. Pobierz plik [`template/gym-tracker-template.xlsx`](template/gym-tracker-template.xlsx) z tego repozytorium.
2. Wgraj go na [Google Drive](https://drive.google.com/) i otwórz w Arkuszach Google.
3. W górnym menu kliknij **Plik → Zapisz jako Arkusze Google** — dostaniesz gotowy arkusz ze wszystkimi 4 zakładkami (`Plan`, `Dziennik`, `Podgląd`, `Postęp`), przykładowym planem, listami rozwijanymi, formułami i wykresami.
4. Dostosuj ćwiczenia w zakładce `Plan` pod siebie.

**Opcja B — ręcznie od zera:**
Utwórz nowy arkusz na [sheets.google.com](https://sheets.google.com/) i dodaj zakładki `Plan`, `Dziennik`, `Podgląd`, `Postęp` z nagłówkami oraz formułami opisanymi powyżej. W `Plan` wpisz swoje ćwiczenia (np. pod `Dzień I` i `Dzień II`).

### 2. Dodaj kod w Google Apps Script
1. W arkuszu otwórz **Rozszerzenia → Apps Script** (najwygodniej na komputerze).
2. W pliku `Kod.gs` wklej zawartość [`apps-script/Kod.gs`](apps-script/Kod.gs).
   *(Jeśli tworzysz skrypt bezpośrednio przez [script.google.com](https://script.google.com/) zamiast z wewnątrz arkusza, wpisz ID swojego arkusza w zmiennej `SPREADSHEET_ID`).*
3. Kliknij **`+` → HTML**, nazwij nowy plik **`Index`** (bez `.html`) i wklej zawartość [`apps-script/Index.html`](apps-script/Index.html).
4. Zapisz projekt (`Ctrl+S` / `Cmd+S`).

### 3. Wdróż jako aplikację internetową
1. Kliknij **Wdróż → Nowe wdrożenie**.
2. Wybierz typ: **Aplikacja internetowa**.
3. Ustaw **Wykonaj jako:** `Ja` oraz **Kto ma dostęp:** `Tylko ja` *(lub `Każdy`, jeśli w Safari na iOS pojawia się konflikt wielu kont Google)*.
4. Kliknij **Wdróż**, przejdź jednorazową autoryzację i skopiuj wygenerowany link `/exec`.

### 4. Dodaj skrót na telefon
- **iPhone (Safari / Chrome):** otwórz link → **Udostępnij** → **Do ekranu początkowego**.
- **Android (Chrome):** otwórz link → menu `⋮` → **Dodaj do ekranu głównego**.

> Uwaga dla iOS: jeśli w Safari pojawia się komunikat *„Nie udało się otworzyć pliku”* przy kilku zalogowanych kontach Google, otwórz link w Chrome na iPhonie i dodaj skrót stamtąd.
