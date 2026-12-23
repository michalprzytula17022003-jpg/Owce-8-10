// Strzyżenie Owiec | 3.3.0 | Minecraft Education
/**
 * Owce – bloczki do mini-gry Strzyżenie Owiec
 */
enum KolorOwcy {
    //% block="czerwona"
    Czerwona = 0,
    //% block="żółta"
    Zolta = 1,
    //% block="zielona"
    Zielona = 2,
    //% block="niebieska"
    Niebieska = 3,
    //% block="czarna"
    Czarna = 4
}

//% color="#C2185B" weight=99 icon="\uf1b0" block="Owce"
namespace owce {
    const NAZWA = ["czerwona", "zolta", "zielona", "niebieska", "czarna"]
    const WELNA = ["red_wool", "yellow_wool", "lime_wool", "blue_wool", "black_wool"]
    const FARBA = ["red_dye", "yellow_dye", "lime_dye", "blue_dye", "black_dye"]
    const WZOR_X = [-8, -4, 0, 4, 8] // gdzie w farbiarni stoi owca-wzór danego koloru
    const znacznik = "SrodekOwiec"

    let srodek: Position = null
    let punkty = [0, 0, 0, 0, 0]
    let predkosc = 1 // ile razy szybciej niż na starcie
    let liczy = false
    let krok = 0
    let pakiet = false // pakiet Owce-Pakiet liczy wełnę (MakeCode nie umie hasitem)
    let czekaNaFarby = false // po zagrodzie: czy pilnować, aż gracz zużyje farby
    let miejsce = 0 // ile owiec już wypuszczono
    let naStado: () => void = null
    let naRunde: () => void = null
    let gdyBum: () => void = null
    let wGrze = false
    let przerwij = false // runda ma się szybko skończyć: nowa zagroda albo nowa gra
    let buduje = false
    let startRundy = 0

    // ===== pomocnicze =====
    // MakeCode wysyła komendy w starej składni: execute <kto> <x y z> <komenda>.
    // Tam komenda zna tylko pozycję, nie obrót, a "execute as/if/run" nie działa.
    function xyz(x: number, y: number, z: number): string {
        return (srodek.getValue(Axis.X) + x) + " " + (srodek.getValue(Axis.Y) + y) + " " + (srodek.getValue(Axis.Z) + z)
    }
    function p(x: number, y: number, z: number): Position {
        return positions.add(srodek, pos(x, y, z))
    }
    function bryla(x: number, y: number, z: number, a: number, b: number, c: number, m: string) {
        player.execute("fill " + xyz(x, y, z) + " " + xyz(a, b, c) + " " + m)
    }
    function klocek(x: number, y: number, z: number, m: string) {
        player.execute("setblock " + xyz(x, y, z) + " " + m)
    }
    function ja(): TargetSelector {
        return mobs.target(LOCAL_PLAYER)
    }
    function zegar(): number {
        return gameplay.timeQuery(TimeQuery.GameTime)
    }
    function doChwili(t: number) {
        while (zegar() < t && !przerwij) loops.pause(50)
    }
    function duzyNapis(tytul: string, opis: string) {
        gameplay.title(ja(), tytul, opis)
    }
    function dzwiek(nazwa: string) {
        player.execute("playsound " + nazwa + " @s")
    }
    // Wybór w kuli wokół punktu zagrody, np. gracze albo wzór w farbiarni
    function wokol(typ: string, dx: number, dz: number, r: number, filtr: string): string {
        return "@e[type=" + typ + ",x=" + (srodek.getValue(Axis.X) + dx) + ",y=" + srodek.getValue(Axis.Y) +
            ",z=" + (srodek.getValue(Axis.Z) + dz) + ",r=" + r + filtr + "]"
    }
    function gracze(filtr: string): string {
        return wokol("player", 0.5, 0.5, 40, filtr)
    }
    // Pod ziemią jest skrytka na złoty blok: tak kod sprawdza warunki w grze.
    function warunek(kto: string): boolean {
        klocek(2, -3, 2, "air")
        player.execute("execute " + kto + " ~ ~ ~ setblock " + xyz(2, -3, 2) + " gold_block")
        const jest = blocks.testForBlock(GOLD_BLOCK, p(2, -3, 2))
        klocek(2, -3, 2, "air")
        return jest
    }
    function obok(tu: Position): boolean {
        if (!srodek) return false
        const dx = tu.getValue(Axis.X) - srodek.getValue(Axis.X)
        const dy = tu.getValue(Axis.Y) - srodek.getValue(Axis.Y)
        const dz = tu.getValue(Axis.Z) - srodek.getValue(Axis.Z)
        return Math.abs(dx) <= 30 && Math.abs(dz) <= 30 && dy >= -3 && dy <= 25
    }
    // Stojak pod ziemią pamięta środek zagrody, bo po ponownym uruchomieniu kod zapomina wszystko.
    function znajdzSrodek(): boolean {
        const przed = player.position()
        player.execute("tp @s @e[type=armor_stand,name=" + znacznik + ",c=1]")
        loops.pause(300)
        const po = player.position()
        if (przed.getValue(Axis.Y) - po.getValue(Axis.Y) < 2) return false
        srodek = positions.add(po, pos(0, 3, 0))
        player.teleport(przed)
        return true
    }
    function brakZagrody(): boolean {
        if (srodek || znajdzSrodek()) return false
        player.execute("title @s times 5 60 10")
        duzyNapis("Najpierw: zagroda", "Wpisz w czacie: zagroda")
        return true
    }

    // Za każdy kłębek wełny: punkty, a kłębek znika. Czarna wełna: wybuch.
    function sprawdz(k: number) {
        if (k == KolorOwcy.Czarna) {
            if (warunek(gracze(pakiet ? ",tag=bum" : ",hasitem={item=black_wool}"))) {
                player.execute("execute " + gracze("") + " ~ ~ ~ particle minecraft:huge_explosion_emitter ~ ~1 ~")
                dzwiek("random.explode")
                player.execute(pakiet ? "tag @s remove bum" : "clear @s black_wool")
                player.execute("title @s times 0 30 10")
                duzyNapis("§cBUM!", "Czarna owca!")
                if (gdyBum) gdyBum()
            }
        } else if (punkty[k] > 0) {
            const kto = gracze(",hasitem={item=" + WELNA[k] + "}")
            player.execute("scoreboard players add " + kto + " punkty " + punkty[k])
            player.execute("clear " + kto + " " + WELNA[k] + " -1 1")
        }
    }

    // po kliknięciu ▶: podpowiedź na czacie, co wpisać
    player.execute("tellraw @s {\"rawtext\":[{\"text\":\"§eWpisz w czacie §lzagroda§r§e, pomaluj owce, a potem wpisz §lgraj\"}]}")

    loops.forever(function () {
        if (srodek && liczy) {
            // funkcja z pakietu: punkty za każdy kolor, czarna wełna daje graczowi znacznik "bum"
            if (pakiet) player.execute("function owce/punkty")
            if (!pakiet || krok % 3 == 0) sprawdz(pakiet ? KolorOwcy.Czarna : krok % 5)
            krok += 1
        } else {
            // funkcja z pakietu daje znacznik "pofarbowane", gdy gracz zużył wszystkie farby
            if (czekaNaFarby && !wGrze) {
                player.execute("function owce/farby")
                if (warunek(gracze(",tag=pofarbowane"))) {
                    czekaNaFarby = false
                    player.execute("title @s times 5 60 10")
                    duzyNapis("§aOwce pomalowane!", "Wpisz w czacie: graj")
                    player.execute("tellraw @s {\"rawtext\":[{\"text\":\"§aOwce pomalowane! Wpisz w czacie §lgraj\"}]}")
                    dzwiek("random.levelup")
                }
            }
            loops.pause(500)
        }
    })

    function sprawdzPakiet(): boolean {
        player.execute("tag @s remove owcePakiet")
        player.execute("function owce/test")
        return warunek(gracze(",tag=owcePakiet"))
    }

    // ===== zagroda =====
    function zagroda() {
        while (buduje) loops.pause(100)
        buduje = true
        czekaNaFarby = false
        przerwij = false
        wGrze = false
        liczy = false
        const tu = player.position()
        if (!srodek) znajdzSrodek()
        const nowa = !obok(tu)
        if (nowa) srodek = tu
        gameplay.setGameMode(CREATIVE, ja())
        player.execute("title @s times 5 60 10")
        duzyNapis(nowa ? "Buduję zagrodę..." : "Odnawiam zagrodę...", "Poczekaj chwilkę")
        player.execute("kill @e[type=sheep,tag=owca]")
        blocks.fill(AIR, p(-23, 0, -23), p(23, 10, 23), FillOperation.Replace)
        blocks.fill(GRASS, p(-23, -1, -23), p(23, -1, 23), FillOperation.Replace)
        blocks.fill(STONE_BRICKS, p(-17, -1, -17), p(17, -1, 17), FillOperation.Replace)
        // w środku trawa: owce ją skubią i odrasta im wełna
        blocks.fill(GRASS, p(-16, -1, -16), p(16, -1, 16), FillOperation.Replace)
        bryla(-17, 0, -17, 17, 0, -17, "oak_fence")
        bryla(-17, 0, 17, 17, 0, 17, "oak_fence")
        bryla(-17, 0, -17, -17, 0, 17, "oak_fence")
        bryla(17, 0, -17, 17, 0, 17, "oak_fence")
        // znacznik środka pod ziemią
        player.execute("kill " + wokol("armor_stand", 0, 0, 6, ",name=" + znacznik))
        klocek(0, -4, 0, "stone")
        bryla(0, -3, 0, 0, -2, 0, "air")
        player.execute("summon armor_stand " + znacznik + " " + xyz(0.5, -3, 0.5))
        // farbiarnia: 5 owiec na postumentach z wełny w kolorze, na jaki trzeba je pomalować
        for (let k = 0; k < 5; k++) {
            klocek(WZOR_X[k], -1, -20, WELNA[k])
            klocek(WZOR_X[k], 2, -20, WELNA[k])
            // pomalowany wzór zostaje przy ponownym "zagroda"
            if (!warunek(wokol("sheep", WZOR_X[k] + 0.5, -19.5, 1.5, ""))) {
                player.execute("summon sheep " + xyz(WZOR_X[k] + 0.5, 0, -19.5) + " spawn_adult")
            }
            player.execute("effect " + wokol("sheep", WZOR_X[k] + 0.5, -19.5, 2, "") + " slowness 99999 255 true")
            player.execute("clear @s " + FARBA[k])
            player.execute("give @s " + FARBA[k] + " 1")
        }
        player.execute("scoreboard objectives add punkty dummy Punkty")
        player.execute("scoreboard objectives add rekord dummy Rekord")
        player.execute("scoreboard objectives add roznica dummy Roznica")
        player.execute("scoreboard objectives add wartosc dummy Wartosc")
        player.execute("scoreboard objectives setdisplay sidebar punkty")
        player.execute("scoreboard objectives setdisplay list rekord")
        player.execute("scoreboard players set @s punkty 0")
        player.execute("scoreboard players add @s rekord 0")
        player.execute("difficulty peaceful")
        player.execute("gamerule dofiretick false")
        player.execute("time set day")
        player.execute("kill " + wokol("item", 0, 0, 30, ""))
        player.execute("tp @s " + xyz(0.5, 0, -22.5) + " facing " + xyz(0.5, 0, -17))
        buduje = false
        duzyNapis("Farbiarnia", "Pomaluj owce farbami")
        dzwiek("random.levelup")
        player.execute("tag @s remove pofarbowane")
        czekaNaFarby = sprawdzPakiet()
    }

    // ===== jedna gra: stado, odliczanie, runda, koniec =====
    function gra() {
        if (brakZagrody()) return
        while (buduje) loops.pause(100)
        wGrze = true
        czekaNaFarby = false
        przerwij = false
        startRundy = zegar()
        miejsce = 0
        punkty = [0, 0, 0, 0, 0]
        predkosc = 1
        player.execute("kill @e[type=sheep,tag=owca]")
        if (naStado) naStado()
        else duzyNapis("Brak owiec!", "Dodaj bloczki do: owce i punkty")
        // kopie przejmują spowolnienie wzorca z farbiarni, więc je zdejmujemy
        player.execute("effect @e[type=sheep,tag=owca] clear")
        // odliczanie
        player.execute("title @s times 0 22 4")
        for (let i = 3; i > 0 && !przerwij; i--) {
            const t = zegar()
            duzyNapis("" + i, "Przygotuj nożyce!")
            dzwiek("note.pling")
            doChwili(t + 20)
        }
        if (!przerwij) {
            player.execute("title @s times 0 30 10")
            duzyNapis("START!", "Strzyż kolorowe owce!")
            // wejście do zagrody z nożycami
            player.execute("tp @s " + xyz(0.5, 0, 0.5))
            player.execute("spawnpoint @s " + xyz(0, 0, 0))
            player.execute("give @s shears 1")
            gameplay.setGameMode(SURVIVAL, ja())
            if (naRunde) naRunde()
            else graj(60)
        }
        // koniec gry
        liczy = false
        player.execute("kill @e[type=sheep,tag=owca]")
        loops.pause(1500) // owce zostawiają łupy chwilę po zniknięciu
        player.execute("kill " + wokol("item", 0, 0, 25, ""))
        player.execute("time set day")
        player.execute("clear @s shears")
        gameplay.setGameMode(CREATIVE, ja())
        wGrze = false
    }

    player.onChat("zagroda", function () {
        zagroda()
    })
    player.onChat("graj", function () {
        gra()
    })
    // Słowo graj albo zagroda w trakcie rundy: MakeCode trzyma je w kolejce do końca poprzedniej
    // rundy, więc tę rundę szybko kończymy (tylko rundę, która trwa już ponad sekundę).
    player.onChat("*", function () {
        const slowo = player.message().toLowerCase()
        if (!wGrze) return
        if (slowo.indexOf("graj") < 0 && slowo.indexOf("zagroda") < 0) return
        if (zegar() - startRundy > 20) {
            przerwij = true
            player.execute("title @s times 5 40 10")
            duzyNapis("Od nowa!", "Poczekaj chwilkę")
        }
    })

    // ===== część 1: owce i punkty =====
    /**
     * Część 1: tu wypuszczasz owce i ustalasz, ile punktów dają
     */
    //% block="owce i punkty"
    //% weight=100
    export function owceIPunkty(handler: () => void) {
        naStado = handler
    }

    /**
     * Wypuszcza owce danego koloru i ustala, ile punktów daje ich wełna. Rozstawia je po całej zagrodzie, owce chodzą same.
     */
    //% block="wypuść $ile owiec koloru $kolor za wełnę $pkt pkt"
    //% ile.defl=10 pkt.defl=1
    //% weight=95
    export function wypusc(ile: number, kolor: KolorOwcy, pkt: number) {
        if (przerwij || !srodek) return
        punkty[kolor] = pkt
        player.execute("scoreboard players set " + NAZWA[kolor] + " wartosc " + pkt)
        const nazwa = "owca_" + NAZWA[kolor]
        player.execute("structure save " + nazwa + " " + xyz(WZOR_X[kolor] - 1, 0, -21) + " " + xyz(WZOR_X[kolor] + 1, 1, -19) + " true disk false")
        for (let i = 0; i < ile && !przerwij; i++) {
            // 80 miejsc w siatce 9 x 9 co 3 kratki (bez środka, tam staje gracz); skok o 37 miesza kolory
            const t = (miejsce * 37) % 80
            const g = t < 40 ? t : t + 1
            const x = (g % 9) * 3 - 12 + Math.floor(miejsce / 80)
            const z = Math.floor(g / 9) * 3 - 12
            miejsce += 1
            player.execute("structure load " + nazwa + " " + xyz(x - 1, 0, z - 1) + " 0_degrees none true false")
        }
        player.execute("tag " + wokol("sheep", 0.5, 0.5, 18, ",tag=!owca") + " add " + NAZWA[kolor])
        player.execute("tag @e[type=sheep,tag=" + NAZWA[kolor] + "] add owca")
    }

    // ===== część 2: runda =====
    /**
     * Część 2: runda – ile trwa i co się dzieje na końcu
     */
    //% block="runda"
    //% weight=85
    export function runda(handler: () => void) {
        naRunde = handler
    }

    /**
     * Liczy punkty za wełnę przez podany czas. Co 20 sekund owce przyspieszają 1,5 raza, wełna odrasta. Na końcu zapisuje rekord.
     */
    //% block="graj przez $sekundy sekund"
    //% sekundy.defl=60
    //% weight=80
    export function graj(sekundy: number) {
        if (przerwij || !wGrze) return
        for (let k = 0; k < 5; k++) player.execute("clear @s " + WELNA[k])
        wyzeruj()
        player.execute("tag @s remove bum")
        pakiet = sprawdzPakiet()
        if (!pakiet) player.say("Punkty liczy pakiet Owce-Pakiet: włącz go w ustawieniach świata (Pakiety zachowań).")
        player.execute("scoreboard objectives setdisplay sidebar punkty")
        liczy = true
        const startT = zegar()
        const koniecT = startT + Math.max(5, Math.min(300, sekundy)) * 20
        let nastepne = startT + 400
        let odrost = startT + 160
        let sek = -1
        while (!przerwij && zegar() < koniecT) {
            const zostalo = Math.max(0, Math.ceil((koniecT - zegar()) / 20))
            if (zostalo != sek) {
                sek = zostalo
                player.execute("title @s actionbar Strzyż owce! Zostało: " + zostalo + " s")
            }
            if (zegar() >= nastepne) {
                nastepne += 400
                if (predkosc < 4) {
                    predkosc *= 1.5
                    // speed: każdy poziom +20%, więc 1,5x ≈ III, 2,25x ≈ VI, 3,4x ≈ XII
                    player.execute("effect @e[type=sheep,tag=owca] speed 99999 " + (Math.round((predkosc - 1) / 0.2) - 1) + " true")
                    player.execute("title @s times 0 25 5")
                    duzyNapis("§eSzybciej!", "Owce przyspieszają")
                    dzwiek("random.orb")
                }
            }
            // co 8 s ostrzyżone owce odzyskują wełnę (to samo zdarzenie, co po zjedzeniu trawy)
            if (zegar() >= odrost) {
                odrost += 160
                player.execute("event entity @e[type=sheep,tag=owca] minecraft:on_eat_block")
            }
            loops.pause(100)
        }
        doChwili(zegar() + 40) // dolicz wełnę podniesioną w ostatniej chwili
        liczy = false
        if (przerwij) return
        // rekord: najlepszy wynik zostaje w świecie
        player.execute("scoreboard players operation @s roznica = @s punkty")
        player.execute("scoreboard players operation @s roznica -= @s rekord")
        const nowy = warunek(gracze(",scores={roznica=1..}"))
        player.execute("scoreboard players operation @s rekord > @s punkty")
        player.execute("title @s times 5 50 10")
        player.execute('titleraw @s subtitle {"rawtext":[{"text":"Twój rekord: "},{"score":{"name":"*","objective":"rekord"}}]}')
        player.execute("title @s title " + (nowy ? "§6NOWY REKORD!" : "KONIEC!"))
        dzwiek(nowy ? "random.levelup" : "random.orb")
        doChwili(zegar() + 50)
    }

    /**
     * Prawda, jeśli mam tyle punktów albo więcej
     */
    //% block="mam co najmniej $ile punktów"
    //% ile.defl=50
    //% weight=75
    export function mamPunktow(ile: number): boolean {
        if (przerwij || !srodek) return false
        return warunek(gracze(",scores={punkty=" + Math.floor(ile) + "..}"))
    }

    /**
     * Duży napis na środku ekranu
     */
    //% block="pokaż napis $tytul|mały napis $podpis"
    //% tytul.defl="MISTRZ STRZYŻENIA!" podpis.defl="Brawo!"
    //% weight=70
    export function napis(tytul: string, podpis: string) {
        if (przerwij) return
        player.execute("title @s times 5 60 10")
        duzyNapis(tytul, podpis)
    }

    function linie(para: number, co: string) {
        if (para == 0) {
            bryla(-21, 0, -22, 21, 0, -22, co)
            bryla(-21, 0, 22, 21, 0, 22, co)
        } else {
            bryla(-22, 0, -21, -22, 0, 21, co)
            bryla(22, 0, -21, 22, 0, 21, co)
        }
    }

    /**
     * Dużo kolorowych fajerwerków dookoła zagrody (kolorowe z pakietu Owce-Pakiet, bez niego białe)
     */
    //% block="fajerwerki"
    //% weight=65
    export function fajerwerki() {
        if (przerwij || !srodek) return
        player.execute("time set midnight")
        player.execute("structure load owce:pokaz " + xyz(-22, 0, -22))
        loops.pause(150)
        const jest = !blocks.testForBlock(AIR, p(-22, 0, -20))
        for (let i = 0; i < 16 && !przerwij; i++) {
            const t = zegar()
            if (jest) {
                linie(i % 2, "redstone_block 0 replace air -1")
            } else {
                for (let k = 0; k < 10; k++) {
                    const a = randint(-21, 21)
                    if (k % 2 == 0) player.execute("summon fireworks_rocket " + xyz(a, 1, k % 4 == 0 ? -22 : 22))
                    else player.execute("summon fireworks_rocket " + xyz(k % 4 == 1 ? -22 : 22, 1, a))
                }
            }
            doChwili(t + 3)
            if (jest) linie(i % 2, "air 0 replace redstone_block -1")
            doChwili(t + 12)
        }
        doChwili(zegar() + 60)
        if (jest) {
            linie(0, "air")
            linie(1, "air")
        }
        player.execute("time set day")
    }

    // ===== część 3: czarna owca =====
    /**
     * Część 3: co się dzieje, gdy podniesiesz czarną wełnę
     */
    //% block="gdy czarna owca wybuchnie"
    //% weight=60
    export function gdyCzarnaWybuchnie(handler: () => void) {
        gdyBum = handler
    }

    /**
     * Ustawia moje punkty na 0
     */
    //% block="wyzeruj moje punkty"
    //% weight=55
    export function wyzeruj() {
        player.execute("scoreboard players set @s punkty 0")
    }
}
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
