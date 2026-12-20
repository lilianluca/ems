# Ztráty přeměny energie

Přehled ztrát, se kterými model už počítá. Nic nového nepočítá, jen sbírá na
jedno místo, co je popsané v jednotlivých výpočtech.

## Fotovoltaika

Výroba se počítá z výkonu panelů podle štítku a postupně se snižuje o tyto
ztráty:

| Ztráta   | Velikost                                     | Popis                                                      | V kódu                                     |
| -------- | -------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------ |
| Stárnutí | 0,5 % výkonu za rok                          | [Stárnutí panelů](fve-vyroba.md#stárnutí-panelů)           | `DEGRADATION_PER_YEAR` v `pv_model.py`     |
| Teplota  | 0,4 % na každý stupeň článku nad 25 °C       | [kroky 3 a 4](fve-vyroba.md#3-jak-teplé-jsou-panely)       | `GAMMA_PDC` v `pv_model.py`                |
| Kabely   | 10 % (kabely, znečištění, nestejné panely)   | [krok 5](fve-vyroba.md#5-ztráty)                           | `DC_LOSSES` v `pv_model.py`                |
| Střídač  | účinnost kolem 96 %, při malém výkonu nižší  | [krok 6](fve-vyroba.md#6-střídač)                          | `ETA_INV_NOM` v `pv_model.py`              |
| Ořezání  | výkon nad výkonem střídače se ztratí         | [krok 6](fve-vyroba.md#6-střídač)                          | `pvlib.inverter.pvwatts`                   |

Pod 25 °C je teplota naopak zisk: studené panely vyrobí víc než podle štítku.

Pro představu: nové pole 10 kWp se střídačem 8 kW vyrobí 21. června za jasné
oblohy 61,2 kWh. Podle štítku by to bylo 78,3 kWh, takže se ztratí asi 22 %.
Z toho teplota vezme 9,4 %, kabely 9,1 % a střídač 3,4 % výroby podle štítku.
Hodnoty jsou spočítané funkcemi z kódu.

## Baterie

| Ztráta                | Velikost                                          | Popis                                      | V kódu                                 |
| --------------------- | ------------------------------------------------- | ------------------------------------------ | -------------------------------------- |
| Nabíjení a vybíjení   | účinnost cyklu, výchozí 90 %, půl na každou cestu | [Model baterie](model-baterie.md)          | `round_trip_efficiency` u baterie      |
| Stárnutí              | úbytek kapacity z cyklů a 1,5 % za rok            | [Zdraví baterie](zdravi-baterie.md)        | `battery_health.py`                    |

Účinnost cyklu se dělí rovným dílem: nabíjení i vybíjení má účinnost
$\sqrt{\eta}$. Při 90 % se z 8 kWh nabitých vrátí 7,2 kWh a 0,8 kWh se ztratí.

Stárnutí energii neztrácí přímo, ale zmenšuje kapacitu, se kterou plán počítá.

## Co model nezná

- Ztráty v rozvodech domu a ve spotřebičích.
- Samovybíjení baterie v klidu.
- Stínění panelů a sníh na nich.
- Skutečné ztráty: vše výše je předpověď, systém nic neměří.

Tepelné čerpadlo a bojler mezi ztráty nepatří. Mají COP větší než 1, takže
dávají víc tepla, než spotřebují elektřiny.
