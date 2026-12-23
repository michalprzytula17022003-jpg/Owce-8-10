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

- 80 owiec rozstawionych po całej zagrodzie, kolory przemieszane. Owce chodzą same, co 20 sekund przyspieszają 1,5 raza, a ostrzyżonym co 8 sekund odrasta wełna.
- Punkty za kłębek wełny ustala dziecko. Czarna owca wybucha.
- Najlepszy wynik zapisuje się jako **Rekord** (na końcu rundy i w liście graczy pod Tab). „NOWY REKORD!”, gdy go pobijesz.
- Bloczek **fajerwerki**: 16 salw z 43 wyrzutni dookoła zagrody.

## Pakiet Owce-Pakiet (raz na komputer, potrzebny do punktów)

`Owce-Pakiet.mcpack` liczy punkty za wełnę i wybuch czarnej owcy, pilnuje, kiedy owce są pomalowane (wtedy pokazuje „Wpisz w czacie: graj”) (MakeCode wysyła komendy w starej wersji, w której nie da się sprawdzić wełny w ekwipunku) oraz ma wyrzutnie pełne kolorowych rakiet.

1. Pobierz `Owce-Pakiet.mcpack` z tego repozytorium i kliknij go dwa razy. Minecraft Education sam go zaimportuje.
2. W ustawieniach świata wejdź w **Pakiety zachowań** i włącz **Strzyżenie Owiec: punkty i fajerwerki**.
3. Wyeksportowany potem świat ma pakiet w środku.

Bez pakietu punkty się nie liczą (na czacie pojawi się przypomnienie), a rakiety są białe.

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
    owce.wypusc(24, KolorOwcy.Czerwona, 1)
    owce.wypusc(20, KolorOwcy.Zolta, 2)
    owce.wypusc(12, KolorOwcy.Zielona, 5)
    owce.wypusc(8, KolorOwcy.Niebieska, 10)
    owce.wypusc(16, KolorOwcy.Czarna, 0)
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
