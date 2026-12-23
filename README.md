# Owce – Strzyżenie Owiec (Minecraft Education, MakeCode)

Wersja 2.0.0. Rozszerzenie z różową zakładką **OWCE** do mini-gry dla dzieci (zajęcia 45 min).

## Użyj jako rozszerzenia

W MakeCode: **Nowy projekt → ROZSZERZENIA** → wklej `https://github.com/michalprzytula17022003-jpg/Owce-8-10` → importuj.
Stary projekt trzyma starą wersję rozszerzenia, więc po każdej aktualizacji zakładaj nowy projekt.

## Gra

Słowa na czacie działają same, bez bloczków „przy poleceniu czatu”:

| Wpisz na czacie (T) | Co się dzieje |
| --- | --- |
| `zagroda` | Buduje zagrodę i farbiarnię wokół Ciebie. Na starej zagrodzie lub obok niej odnawia ją w tym samym miejscu (także po ponownym ▶). W trakcie rundy najpierw ją kończy. |
| `graj` | Stado, odliczanie, runda, wynik. Wpisane w trakcie rundy zaczyna od nowa. |

Najpierw pomaluj 5 owiec w farbiarni – gra klonuje je jako kolorowe stado. Pomalowane owce zostają przy następnym `zagroda`.

- 40 owiec rozstawionych równo dookoła toru, kolory przemieszane. Owce biegną w kółko po kwadracie wokół środka, popchnięte same wracają na tor, co 20 sekund trochę przyspieszają.
- Punkty za kłębek wełny ustala dziecko. Czarna owca wybucha.
- Najlepszy wynik zapisuje się jako **Rekord** (na końcu rundy i w liście graczy pod Tab). „NOWY REKORD!”, gdy go pobijesz.
- Bloczek **fajerwerki**: 16 salw z 43 wyrzutni dookoła zagrody.

## Pakiet z fajerwerkami (raz na komputer)

`Owce-Fajerwerki.mcpack` ma gotowe wyrzutnie pełne kolorowych rakiet. Komendą nie da się zrobić kolorowej rakiety, dlatego są w pakiecie.

1. Pobierz `Owce-Fajerwerki.mcpack` z tego repozytorium i kliknij go dwa razy. Minecraft Education sam go zaimportuje.
2. W ustawieniach świata wejdź w **Pakiety zachowań** i włącz **Strzyżenie Owiec: fajerwerki**.
3. Wyeksportowany potem świat ma pakiet w środku.

Bez pakietu rakiety są białe.

## Kod dziecka: 3 części

1. **owce i punkty** – ile owiec każdego koloru i ile punktów daje ich wełna.
2. **runda** – ile trwa gra i co się dzieje na końcu.
3. **gdy czarna owca wybuchnie** – co się dzieje po wybuchu.

### Kod startowy (wklej w widoku JavaScript i przełącz na Bloki)

```typescript
owce.owceIPunkty(function () {
})
owce.runda(function () {
})
owce.gdyCzarnaWybuchnie(function () {
})
```

### Rozwiązanie

```typescript
owce.owceIPunkty(function () {
    owce.wypusc(12, KolorOwcy.Czerwona, 1)
    owce.wypusc(10, KolorOwcy.Zolta, 2)
    owce.wypusc(6, KolorOwcy.Zielona, 5)
    owce.wypusc(4, KolorOwcy.Niebieska, 10)
    owce.wypusc(8, KolorOwcy.Czarna, 0)
})
owce.runda(function () {
    owce.graj(60)
    if (owce.mamPunktow(50)) {
        owce.fajerwerki()
    }
})
owce.gdyCzarnaWybuchnie(function () {
    owce.wyzeruj()
})
```
