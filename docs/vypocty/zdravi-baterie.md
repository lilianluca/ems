# Zdraví baterie

Baterie stárne používáním i časem a postupně pojme méně energie. Tento dokument
popisuje, jak systém odhaduje, **kolik kapacity baterii zbývá**, a jak s tím
počítá při plánování.

Je to stejný jev, jaký znáš z mobilního telefonu. Po dvou letech vydrží kratší
dobu, i když ukazuje 100 %. Těch „100 %" už je menší množství energie než u
nového.

## Tři pojmy

### Cyklus

Jeden cyklus je jedno úplné nabití a jedno úplné vybití celé kapacity.

Baterie se ale málokdy nabije a vybije celá najednou. Proto se počítají
**ekvivalentní plné cykly**: sečte se všechna energie, kterou baterie kdy vydala,
a přepočítá se na to, kolikrát by to bylo celou kapacitou.

U baterie s kapacitou 10 kWh:

- jedno vybití 10 kWh je 1 cyklus,
- dvě vybití po 5 kWh jsou také 1 cyklus,
- čtyři vybití po 2,5 kWh jsou také 1 cyklus.

### Zdraví

Zdraví říká, kolik procent původní kapacity baterie ještě má. Nová má 100 %.

V angličtině se mu říká _state of health_, zkráceně **SoH**. Neplést se stavem
nabití (SoC):

|                    | Stav nabití (SoC)               | Zdraví (SoH)               |
| ------------------ | ------------------------------- | -------------------------- |
| Co říká            | jak je baterie právě teď nabitá | kolik se do ní vůbec vejde |
| Jak rychle se mění | během hodin                     | během let                  |
| Dá se vrátit zpět  | ano, nabitím                    | ne                         |

### Životnost v cyklech

Výrobce v datovém listu uvádí, kolik cyklů baterie vydrží. Typický údaj je
„6 000 cyklů". Znamená to: **po 6 000 cyklech bude mít baterie 80 % původní
kapacity.**

Baterie na 80 % nepřestane fungovat. Je to jen dohodnutá hranice, které se říká
konec životnosti. Má tři důvody:

- **Srovnání.** Životnost potřebuje nějakou definici konce, jinak by čísla od
  různých výrobců nešla porovnat.
- **Chování baterie.** Do 80 % kapacita klesá pomalu a zhruba rovnoměrně. Pod
  touto hranicí se pokles často zrychluje a hůř se předvídá.
- **Záruka.** Výrobci obvykle ručí právě za to, že kapacita po určitou dobu nebo
  počet cyklů neklesne pod 80 %, někdy 70 %.

### Stárnutí časem

Baterie ztrácí kapacitu i tehdy, když se nepoužívá. Chemické reakce uvnitř
článků běží pořád, nejen při nabíjení a vybíjení. Říká se tomu **kalendářní
stárnutí**, na rozdíl od **cyklického stárnutí** z používání.

Datový list kalendářní stárnutí neuvádí. Záruka sice říká něco jako „10 let do
70 %", ale to je hranice, za kterou výrobce ručí, ne očekávaný průběh.

Model proto počítá s pevným úbytkem **1,5 % původní kapacity za rok**. Je to
náš odhad, opřený o měření domácích baterií v provozu:

- Figgener a kol. osm let měřili 21 domácích baterií v Německu. Ztrácely
  v průměru **2 až 3 procentní body kapacity za rok** [[1]](#zdroje), a to
  dohromady z času i z používání.
- Typická domácí baterie udělá asi 200 až 250 cyklů za rok. Při životnosti
  6 000 cyklů jí podle tohoto modelu ubere používání 0,7 až 0,8 % za rok.
- Na stárnutí časem tedy zbývá zhruba 1,2 až 2,3 % za rok. Model bere
  1,5 %, spíš ze spodní části rozsahu, protože novější baterie bývají
  odolnější.

Kontrola: baterie z [příkladu níže](#příklad-baterie-stará-dva-roky) ztrácí
celkem 2,2 % za rok, tedy na spodním okraji měření.

Stáří baterie se počítá od data, kdy byla uvedena do provozu:

$$
\text{stáří} = \frac{\text{dnes} - \text{uvedeno do provozu}}{365\ \text{dní}}
$$

Rok má 365 dní, stejně jako při výpočtu tempa ve [výhledu](#výhled-do-konce-životnosti).
Přestupné roky se zanedbávají, za deset let to dělá chybu 2,5 dne, tedy asi
0,01 % kapacity.

## Vstupy a výstupy

| Vstup                     | Příklad      | Jednotka | Odkud                  |
| ------------------------- | ------------ | -------- | ---------------------- |
| Vybitá energie od začátku | 2 190        | kWh      | historie stavu baterie |
| Kapacita                  | 10           | kWh      | parametr baterie       |
| Životnost                 | 6 000        | cyklů    | parametr baterie       |
| Uvedeno do provozu        | před 1 rokem | datum    | parametr baterie       |
| Úbytek časem              | 1,5          | % za rok | pevně v kódu           |

| Výstup                     | Jednotka           |
| -------------------------- | ------------------ |
| Počet ekvivalentních cyklů | –                  |
| Zdraví                     | podíl, 1,0 = 100 % |
| Efektivní kapacita         | kWh                |
| Výhled do konce životnosti | roky               |

## Výpočet

### Krok 1: vybitá energie

Každý záznam o stavu baterie obsahuje vybíjecí výkon, který platil jednu
čtvrthodinu. Energie se z výkonu získá vynásobením délkou kroku. Sečtením všech
záznamů vyjde celková vybitá energie:

$$
E_{\text{vybitá}} = \sum_{\text{záznamy}} P_{\text{vyb}} \times \Delta t
$$

Počítá se jen vybíjení. Co baterie vydala, musela předtím přijmout, takže stačí
sledovat jednu stranu cyklu.

### Krok 2: počet cyklů

$$
\text{cykly} = \frac{E_{\text{vybitá}}}{\text{kapacita}}
$$

Dělí se kapacitou z datového listu, ne tou už sníženou. Tak je definována i
životnost, se kterou se počet cyklů porovnává.

### Krok 3: úbytek z cyklů

Model předpokládá, že každý cyklus ubere stejný kousek kapacity.

Za celou životnost baterie klesne ze 100 % na 80 %. Přijde tedy o **20 %**
kapacity, což je ve vzorci číslo 0,2:

$$
0{,}2 = 1 - 0{,}8
$$

Z těchto 20 % je pryč taková část, jaká část životnosti už uběhla:

$$
\text{úbytek z cyklů} = 0{,}2 \times \frac{\text{cykly}}{\text{životnost}}
$$

| Část vzorce       | Význam                          | Po 3 000 cyklech z 6 000 |
| ----------------- | ------------------------------- | ------------------------ |
| cykly / životnost | jaká část životnosti uběhla     | 0,5 (polovina)           |
| 0,2 × podíl       | o kolik kapacity baterie přišla | 0,2 × 0,5 = 0,1 (10 %)   |

Při životnosti 6 000 cyklů ubere jeden cyklus 0,2 / 6 000, tedy asi 0,0033 %
kapacity.

### Krok 4: úbytek časem

$$
\text{úbytek časem} = 0{,}015 \times \text{stáří v letech}
$$

Po roce je to 1,5 %, po deseti letech 15 %. Stáří se počítá k dnešku a platí
pro celý plán. Za dva dny plánu se úbytek změní o 0,008 %.

### Krok 5: zdraví

Oba úbytky se sečtou:

$$
\text{zdraví} = 1 - \text{úbytek z cyklů} - \text{úbytek časem}
$$

Sčítat úbytek z času a z používání je obvyklý postup modelů stárnutí
[[2]](#zdroje). Předpokládá, že se oba druhy stárnutí navzájem neovlivňují.

Zdraví nemůže klesnout pod nulu. Výpočet se na nule zastaví.

### Krok 6: efektivní kapacita

$$
\text{efektivní kapacita} = \text{kapacita} \times \text{zdraví}
$$

To je kapacita, se kterou systém dál počítá.

## Příklad: rok provozu

Baterie 10 kWh s životností 6 000 cyklů je rok v provozu a každý večer vydá
6 kWh.

| Krok                  | Výpočet                 | Výsledek      |
| --------------------- | ----------------------- | ------------- |
| Vybitá energie za rok | 6 × 365                 | 2 190 kWh     |
| Počet cyklů           | 2 190 / 10              | 219           |
| Úbytek z cyklů        | 0,2 × 219 / 6 000       | 0,73 %        |
| Úbytek časem          | 1,5 % × 1               | 1,50 %        |
| Zdraví                | 100 % − 0,73 % − 1,50 % | **97,77 %**   |
| Efektivní kapacita    | 10 × 0,9777             | **9,777 kWh** |

Za rok běžného provozu tedy baterie ztratí něco přes 2 % kapacity, víc času
než používáním.

### Jak zdraví klesá s věkem

Stejná baterie, stále 219 cyklů za rok:

| Stáří   | Cykly | Z cyklů | Časem   | Zdraví  | Efektivní kapacita |
| ------: | ----: | ------: | ------: | ------: | -----------------: |
| nová    |     0 |  0,00 % |  0,00 % |   100 % |          10,00 kWh |
| 1 rok   |   219 |  0,73 % |  1,50 % | 97,77 % |           9,78 kWh |
| 3 roky  |   657 |  2,19 % |  4,50 % | 93,31 % |           9,33 kWh |
| 5 let   | 1 095 |  3,65 % |  7,50 % | 88,85 % |           8,89 kWh |
| 9 let   | 1 971 |  6,57 % | 13,50 % | 79,93 % |           7,99 kWh |
| 10 let  | 2 190 |  7,30 % | 15,00 % | 77,70 % |           7,77 kWh |

Na 80 % se baterie dostane po necelých devíti letech. Kdyby stárla jen
cykly, trvalo by to 6 000 / 219 = 27 let. U domácí baterie, která udělá
méně než jeden cyklus denně, tedy rozhoduje hlavně čas.

V 6 000 cyklech bez stárnutí časem je úbytek z cyklů přesně 20 %, jak říká
datový list. Model pokračuje stejným tempem i za touto hranicí.

## Co se s efektivní kapacitou děje

Plán i simulace počítají s efektivní kapacitou, ne s tou z datového listu. Meze
nabití jsou procenta z kapacity, takže se s ní zmenšují i ony.

Baterie z příkladu má povolený rozsah 10–95 %:

|                     | Nová baterie |   Po roce |
| ------------------- | -----------: | --------: |
| Kapacita            |   10,000 kWh | 9,777 kWh |
| Spodní mez (10 %)   |    1,000 kWh | 0,978 kWh |
| Horní mez (95 %)    |    9,500 kWh | 9,288 kWh |
| Využitelná kapacita |    8,500 kWh | 8,310 kWh |

Kdyby plán počítal s původní kapacitou, plánoval by nabití na 9,5 kWh, kam se už
opotřebená baterie nedostane.

Stejně se počítá i stav nabití v procentech na dashboardu. Je to podíl z
efektivní kapacity, takže plně nabitá opotřebená baterie ukazuje 95 %, ne méně.
Podrobnosti o mezích jsou v [modelu baterie](model-baterie.md).

## Výhled do konce životnosti

Výhled odpovídá na otázku: **při současném tempu používání, za jak dlouho klesne
zdraví na 80 %?**

K odpovědi jsou potřeba dvě čísla, která se snadno spletou:

|                  | Cykly dosud                     | Tempo                      |
| ---------------- | ------------------------------- | -------------------------- |
| Co říká          | kolik cyklů má baterie za sebou | jak rychle cykly přibývají |
| Jednotka         | cykly                           | cykly za rok               |
| Z čeho se počítá | z celé historie                 | z posledního roku          |

Cykly dosud říkají, kolik životnosti je pryč. Tempo říká, jak rychle ubývá ta
zbylá.

### Krok 1: cykly za měřené období

Nejdřív se zjistí, kolik cyklů baterie udělala za období, které známe. Je to
stejný výpočet jako u cyklů dosud, jen se nesčítá celá historie, ale pouze
měřené období:

$$
\text{cykly za období} = \frac{E_{\text{vybitá za období}}}{\text{kapacita}}
$$

Měřeným obdobím je **posledních 365 dní**. Je-li historie baterie kratší, vezme
se celá.

Například baterie 10 kWh, která běží 90 dní a vydala 600 kWh, udělala
600 / 10 = **60 cyklů za 90 dní**.

#### Proč zrovna rok

Baterie u fotovoltaiky cykluje v létě výrazně víc než v zimě. Kdyby se tempo
bralo z kratšího období, například z posledního měsíce, výhled by v červenci
vyšel pesimisticky a v prosinci optimisticky, přestože se na baterii ani na jejím
používání nic nezměnilo. Rok pokryje všechna roční období.

Cenou je pomalejší reakce. Když se používání baterie změní, například přibude
tepelné čerpadlo, výhled to plně zachytí až za rok.

U baterie mladší než rok je obdobím celá její historie. Tempo je pak průměr za
celý její dosavadní život a první rok se ještě může měnit podle ročního období,
ve kterém začala.

### Krok 2: přepočet na rok

Výsledek prvního kroku platí pro měřené období. Výhled ale potřebuje tempo za
rok. Přepočítá se trojčlenkou: kolikrát se měřené období vejde do roku, tolikrát
víc cyklů baterie za rok udělá.

$$
\text{cyklů za rok} = \text{cykly za období} \times \frac{365}{\text{počet dní období}}
$$

Pokračování příkladu: 90 dní se do roku vejde 365 / 90 = 4,06krát, takže tempo
je 60 × 4,06 = **243 cyklů za rok**.

Když je měřeným obdobím právě rok, zlomek je 365 / 365 = 1 a tempo se rovná
počtu cyklů za období. Přepočet se tedy projeví jen u baterie mladší než rok.

### Krok 3: o kolik zdraví ubývá za rok

Za rok ubere kapacitu jak používání, tak čas:

$$
\text{úbytek za rok} = 0{,}2 \times \frac{\text{cyklů za rok}}{\text{životnost}} + 0{,}015
$$

### Krok 4: jak dlouho to potrvá

Do konce životnosti zbývá rozdíl mezi současným zdravím a hranicí 80 %:

$$
\text{let do konce životnosti} = \frac{\text{zdraví} - 0{,}8}{\text{úbytek za rok}}
$$

Je-li zdraví už pod 80 %, výhled je nula.

### Příklad: baterie stará dva roky

Baterie 10 kWh s životností 6 000 cyklů běží dva roky. Od začátku vydala
4 000 kWh, z toho za posledních 365 dní 2 190 kWh.

| Krok                      | Výpočet                     | Výsledek         |
| ------------------------- | --------------------------- | ---------------- |
| Cykly dosud               | 4 000 / 10                  | 400              |
| Úbytek z cyklů            | 0,2 × 400 / 6 000           | 1,33 %           |
| Úbytek časem              | 1,5 % × 2                   | 3,00 %           |
| Zdraví                    | 100 % − 1,33 % − 3,00 %     | 95,67 %          |
| Cykly za období (365 dní) | 2 190 / 10                  | 219              |
| Tempo                     | 219 × 365 / 365             | 219 cyklů za rok |
| Úbytek za rok             | 0,2 × 219 / 6 000 + 1,5 %   | 2,23 %           |
| Výhled                    | (95,67 % − 80 %) / 2,23 %   | **7,0 roku**     |

Cykly dosud (400) a tempo (219 za rok) jsou různá čísla. Baterie první rok
cyklovala méně než druhý, takže tempo neodpovídá polovině celkového počtu.

Kdyby model stárnutí časem neznal, vyšel by výhled 25,6 roku. Baterie by se tak
dožila skoro třiceti let, což u domácích baterií nikdo nepozoruje. S časem
vychází konec životnosti po devíti letech provozu, v souladu s měřením, kde se
jednotlivé baterie dostaly na 80 % po pěti až sedmi letech a ostatní později
[[1]](#zdroje).

### Příklad: baterie stará tři měsíce

Baterie běží 90 dní a vydala 600 kWh. Rok historie nemá, obdobím je celých
90 dní. Stáří je 90 / 365 = 0,25 roku.

| Krok                     | Výpočet                      | Výsledek         |
| ------------------------ | ---------------------------- | ---------------- |
| Cykly dosud              | 600 / 10                     | 60               |
| Úbytek z cyklů           | 0,2 × 60 / 6 000             | 0,20 %           |
| Úbytek časem             | 1,5 % × 0,25                 | 0,37 %           |
| Zdraví                   | 100 % − 0,20 % − 0,37 %      | 99,43 %          |
| Cykly za období (90 dní) | 600 / 10                     | 60               |
| Tempo                    | 60 × 365 / 90                | 243 cyklů za rok |
| Úbytek za rok            | 0,2 × 243 / 6 000 + 1,5 %    | 2,31 %           |
| Výhled                   | (99,43 % − 80 %) / 2,31 %    | **8,4 roku**     |

### Baterie, která se nepoužívá

Při nulovém tempu stárne baterie jen časem. Nová nepoužívaná baterie má výhled
0,2 / 0,015 = **13,3 roku**. Dřív se výhled v takovém případě neukázal, protože
by vyšlo nekonečno.

Delší výhled model dát nemůže: čas ubírá kapacitu vždy, i bez používání.
Hranice 30 let, nad kterou aplikace psala „více než 30 let", proto už není
potřeba.

### Kdy se výhled neukáže

- **Baterie má méně než jeden den historie.** Z pár hodin se rok odhadnout nedá.
  Jeden večerní výboj by se promítl, jako by trval nepřetržitě.

## Vliv životnosti z datového listu

Jak moc záleží na jediném parametru, který do výpočtu zadáváš? Baterie z příkladu
roku provozu (219 cyklů dosud, tempo 219 cyklů za rok) se dvěma různými
životnostmi:

|   Životnost | Zdraví po roce |   Výhled |
| ----------: | -------------: | -------: |
| 6 000 cyklů |        97,77 % | 8,0 roku |
| 3 000 cyklů |        97,04 % | 5,8 roku |

Poloviční životnost znamená dvojnásobný úbytek z cyklů. Výhled ale klesne jen
asi o čtvrtinu, protože stárnutí časem je u obou baterií stejné. Skutečnou
hodnotu z datového listu se přesto vyplatí zadat. Výchozí hodnota 6 000 cyklů
je jen rozumný odhad pro dnešní domácí baterie.

## Kde to je v kódu

| Co                                         | Kde                                                                                               |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Výpočet cyklů, zdraví a efektivní kapacity | `battery_health` v [devices/battery_health.py](../../server/src/devices/battery_health.py)        |
| Výpočet výhledu                            | `years_to_end_of_life` tamtéž                                                                     |
| Hranice konce životnosti (80 %)            | `END_OF_LIFE_HEALTH` tamtéž                                                                       |
| Úbytek časem (1,5 % za rok)                | `CALENDAR_FADE_PER_YEAR` tamtéž                                                                   |
| Stáří baterie                              | `years_in_service` v [devices/age.py](../../server/src/devices/age.py)                            |
| Součet vybité energie                      | `read_discharged_kwh` v [devices/battery_state.py](../../server/src/devices/battery_state.py)     |
| Tempo z posledního roku                    | `DeviceService._years_to_end_of_life` v [devices/service.py](../../server/src/devices/service.py) |
| Použití efektivní kapacity v plánu         | `battery_spec` v [optimization/service.py](../../server/src/optimization/service.py)              |
| Parametr životnosti                        | `cycle_life` v [devices/models.py](../../server/src/devices/models.py)                            |
| Datum uvedení do provozu                   | `commissioned_on` tamtéž                                                                          |
| Testy                                      | [tests/test_battery_health.py](../../server/tests/test_battery_health.py)                         |

Datum uvedení do provozu nesmí být v budoucnosti. U baterií založených před
touto změnou se doplní den, kdy byla baterie v systému založena. Skutečné datum
je potřeba opravit na stránce **Zařízení**.

## Předpoklady a omezení

Model stojí na jediném údaji, který výrobce opravdu uvádí, a na jednom
odhadu z měření v provozu. Zanedbává tyto věci:

- **Stárnutí časem je stejné pro všechny baterie.** Ve skutečnosti záleží na
  chemii článků, na teplotě a na tom, jak nabitá baterie stojí. Plně nabitá
  baterie v teple stárne rychleji než napůl nabitá v chladu.
- **Stárnutí časem je rovnoměrné.** Laboratorní měření ukazují, že úbytek časem
  se postupně zpomaluje [[2]](#zdroje). Model proto v prvních letech úbytek
  spíš podceňuje a v pozdějších přeceňuje.
- **Hloubku vybití.** Mělké cykly, například mezi 40 a 60 %, škodí baterii méně
  než plné. Model počítá každou kilowatthodinu stejně.
- **Teplotu a rychlost nabíjení.** Horko a rychlé nabíjení stárnutí urychlují.
- **Skutečný průběh cyklického stárnutí.** Ve skutečnosti baterie ztrácí
  rychleji na začátku a ke konci života. Model předpokládá rovnoměrný úbytek.
- **Oba druhy stárnutí se neovlivňují.** Model je jen sčítá.
- **Hranice 80 % je pevná.** Někteří výrobci uvádějí životnost do 70 % nebo
  60 %. Pro takovou baterii model zdraví podhodnocuje.
- **Historie cyklů musí být úplná.** Cykly se počítají ze zaznamenaných stavů
  baterie. Cykly z doby, kdy systém neběžel nebo ještě neexistoval, model nezná.
  Stárnutí časem to netrpí, protože se počítá od data uvedení do provozu.
- **Cena opotřebení se do úspor nepočítá.** Každý cyklus baterii o něco
  opotřebí, ale [úspory](uspory.md) to nezohledňují a plán se tím neřídí.

## Zdroje

1. FIGGENER, J. et al. [Multi-year field measurements of home storage systems and their use in capacity estimation](https://doi.org/10.1038/s41560-024-01620-9).
   Nature Energy, 9(11), 2024. Osm let měření 21 domácích baterií v Německu:
   průměrný úbytek 2 až 3 procentní body kapacity za rok, jednotlivé baterie
   na 80 % po pěti až sedmi letech. Čísla jsou převzata ze shrnutí článku v
   [ESS News](https://www.ess-news.com/2024/09/18/most-home-battery-storage-systems-meet-warranty-claims-new-research-finds/),
   plný text nebyl dostupný.
2. SCHMALSTIEG, J. et al. [A holistic aging model for Li(NiMnCo)O2 based 18650 lithium-ion batteries](https://typeset.io/papers/a-holistic-aging-model-for-li-nimnco-o2-based-18650-lithium-13rsylloje).
   Journal of Power Sources, 2014. Model stárnutí z laboratorních testů více
   než 60 článků, který skládá úbytek kapacity z kalendářního a cyklického
   stárnutí. Kalendářní úbytek v něm roste pomaleji než úměrně času.
