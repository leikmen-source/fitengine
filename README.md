# FitEngine 4 (etap 1)

`npm ci`, potem `npm run dev`. Kontrole: `npm run lint`, `npm test`, `npm run build`.

## APK
- GitHub: wgraj projekt do repozytorium, zakładka Actions > APK > pobierz `fitengine-apk`.
- Lokalnie: Android Studio (SDK) i JDK 21, następnie `npm run build:android`.
- Instalacja: skopiuj APK na telefon i zezwól na instalację z tego źródła, albo `adb install -r dist-android/fitengine-debug.apk`.
- APK debug z GitHub Actions ma za każdym razem inny klucz: przed aktualizacją zrób kopię danych i odinstaluj poprzednią wersję.

## Struktura
`components/`, `services/` (stan i IndexedDB), `utils/` (logika i testy), `types/`, `data/` (dane ze starej aplikacji).

## Generator
Regeneracja: 48–72 h (duże partie) lub 24–48 h (małe), zależnie od liczby serii i RPE. Poniżej 60% ćwiczenie jest pomijane, poniżej 90% robione lekko.
Progresja: +1 powtórzenie, na górze zakresu większy ciężar; po niepowodzeniu bez zmian, po dwóch −10%.

## Jeszcze brak
Stoper, minutnik przerwy, blokada wygaszania, zamiana/dodawanie ćwiczeń, ilustracje, eksport CSV i do pliku, Google Apps Script, ekran regeneracji, onboarding, release APK/AAB z własnym kluczem.
