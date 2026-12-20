# Predikce výroby fotovoltaiky

Výpočet odhaduje, **kolik elektřiny fotovoltaika vyrobí v každé čtvrthodině**
dnes a zítra. Vychází z předpovědi počasí a z parametrů panelů a střídače.
Výsledek používá [plán baterie](plan-rule-based.md) a [bilance](uspory.md).

Fyzikální výpočty dělá knihovna **pvlib** [[1]](#zdroje), která je pro modelování
fotovoltaiky běžně používaná. Náš kód jen vybírá její modely, předává jim data a
skládá je za sebe.

## Co potřebujeme vědět

Parametry fotovoltaiky, zadávají se na stránce **Zařízení**:

| Parametr           | Jednotka | Význam                                                        |
| ------------------ | -------- | ------------------------------------------------------------- |
| Výkon panelů       | kWp      | špičkový výkon všech panelů pole, když byly nové              |
| Výkon střídače     | kW       | kolik střídač nejvýš dodá do domu                             |
| Sklon              | °        | 0° vodorovně, 90° svisle                                      |
| Azimut             | °        | kam panely míří: 90° východ, 180° jih, 270° západ             |
| Uvedeno do provozu | datum    | odkdy panely stárnou, viz [Stárnutí panelů](#stárnutí-panelů) |

Lokalita může mít víc polí, třeba jedno na jižní a jedno na západní střeše.
Každé se počítá zvlášť a výroba lokality je jejich součet.

Ze souřadnic lokality se počítá poloha slunce a stahuje předpověď počasí.

### Předpověď počasí

Systém každou hodinu stahuje předpověď z **Open-Meteo** [[2]](#zdroje) na dnešek a
zítřek po čtvrthodinách. Pro střední Evropu ji Open-Meteo bere z modelu ICON-D2
německé meteorologické služby, který záření počítá přímo po 15 minutách. Pro
výrobu se používají čtyři veličiny:

| Veličina                      | Zkratka | Co znamená                                                         |
| ----------------------------- | ------- | ------------------------------------------------------------------ |
| Globální horizontální záření  | GHI     | všechno sluneční záření dopadající na vodorovnou plochu            |
| Přímé normálové záření        | DNI     | záření přímo od slunce na plochu natočenou kolmo ke slunci         |
| Difuzní horizontální záření   | DHI     | záření rozptýlené oblohou a mraky, dopadající na vodorovnou plochu |
| Teplota vzduchu               | –       | teplota 2 m nad zemí                                               |

Záření je ve W/m². Tři složky spolu souvisejí: GHI je přímé záření přepočtené na
vodorovnou plochu plus difuzní, tedy $\text{GHI} = \text{DNI} \cdot \cos(\text{zenit}) + \text{DHI}$.
Za jasna převládá přímé záření, při zatažené obloze skoro všechno záření je
difuzní.

Záření je **průměr za předchozích 15 minut** [[2]](#zdroje): hodnota s časem
12:15 je průměr za 12:00–12:15. Zbytek systému ale čtvrthodinu označuje jejím
začátkem, stejně jako ceny a spotřebu. Před výpočtem se proto záření posune o
čtvrthodinu zpět, k té čtvrthodině, ze které je průměr. Hodnota s časem 12:15
patří ke čtvrthodině 12:00–12:15. Teplota se neposouvá, protože ji Open-Meteo
udává pro daný okamžik.

## Výpočet krok za krokem

Pro každou čtvrthodinu předpovědi:

```mermaid
flowchart LR
    slunce["1. Poloha slunce"] --> panel["2. Záření na panely"]
    pocasi["Předpověď počasí"] --> panel
    panel --> teplota["3. Teplota panelů"]
    pocasi --> teplota
    panel --> dc["4. Stejnosměrný výkon"]
    teplota --> dc
    dc --> ztraty["5. Ztráty"]
    ztraty --> ac["6. Střídač"]
```

### 1. Kde je slunce

Z času a souřadnic se spočítá **výška slunce nad obzorem** a jeho **azimut**.
Výška se bere zdánlivá, tedy včetně lomu světla v atmosféře. Poloha se počítá
pro **střed čtvrthodiny**, stejně jako u [osvětlení](osvetleni.md). Ke středu
se vztahuje i průměrné záření z předpovědi.

### 2. Kolik záření dopadne na panely

Předpověď udává záření na vodorovnou plochu, panely jsou ale skloněné. Přepočet
na rovinu panelů se jmenuje transpozice a jeho výsledkem je záření v rovině
panelů, POA (z anglického _plane of array_). Skládá se ze tří částí:

- **Přímé záření** se přepočítá geometricky podle úhlu, pod kterým paprsky na
  panel dopadají. Panel natočený ke slunci dostane plné DNI, panel odvrácený
  nic.
- **Difuzní záření z oblohy** se počítá **Perezovým modelem** [[3]](#zdroje).
  Obloha nesvítí všude stejně: kolem slunce a u obzoru je jasnější. Perezův
  model to zohledňuje, proto je přesnější než předpoklad rovnoměrně jasné
  oblohy.
- **Záření odražené od země** se počítá s odrazivostí země 0,25, což je výchozí
  hodnota pvlib pro běžný terén.

### 3. Jak teplé jsou panely

Panely se na slunci zahřívají a s teplotou klesá jejich výkon. Teplota článků se
počítá **Faimanovým modelem** [[4]](#zdroje):

$$
T_\text{článek} = T_\text{vzduch} + \frac{\text{POA}}{u_0 + u_1 \cdot v}
$$

Koeficienty $u_0 = 25$ a $u_1 = 6{,}84$ jsou výchozí hodnoty pvlib, změřené
Faimanem na panelech na volné konstrukci. Rychlost větru $v$ nestahujeme, proto
se bere výchozí 1 m/s. Jmenovatel je tedy 31,84 a panel je při plném slunci
1 000 W/m² teplejší než vzduch asi o 31 °C.

### 4. Stejnosměrný výkon panelů

Výkon panelů se počítá modelem **PVWatts** [[5]](#zdroje). Výkon je úměrný záření
a s každým stupněm nad 25 °C klesá o 0,4 %:

$$
P_\text{DC} = \frac{\text{POA}}{1\,000\ \text{W/m}^2} \times P_\text{panely} \times \bigl(1 + \gamma \cdot (T_\text{článek} - 25)\bigr)
$$

Teplotní koeficient $\gamma = -0{,}004$ za °C je náš výběr z rozsahu −0,002 až
−0,005, který uvádí dokumentace pvlib pro běžné panely. Výkon panelů v kWp je
změřený právě při 1 000 W/m² a 25 °C.

$P_\text{panely}$ je výkon panelů snížený o stárnutí, viz
[Stárnutí panelů](#stárnutí-panelů).

### 5. Ztráty

Od stejnosměrného výkonu se odečte **10 %** za kabely, znečištění panelů a
nestejné panely v řetězci. Je to náš odhad. Model PVWatts počítá ve výchozím
nastavení se ztrátami 14,08 %, ale ty zahrnují i výpadky provozu (3 %) a
stínění (3 %). Stínění nepočítáme, protože ho bez znalosti okolí domu nejde
odhadnout.

### 6. Střídač

Střídač mění stejnosměrný proud na střídavý. Jeho účinnost se počítá podle
křivky PVWatts:

$$
\eta = \frac{0{,}96}{0{,}9637}\left(-0{,}0162\,\zeta - \frac{0{,}0059}{\zeta} + 0{,}9858\right),
\qquad \zeta = \frac{P_\text{DC}}{P_\text{střídač} / 0{,}96}
$$

$$
P_\text{AC} = \min(\eta \cdot P_\text{DC},\ P_\text{střídač})
$$

Jmenovitá účinnost 0,96 a referenční 0,9637 jsou hodnoty PVWatts. Střídač je
nejúčinnější kolem plného výkonu a při malém výkonu účinnost klesá. Víc než svůj
výkon do domu nedodá. Výkon nad tento limit se ztratí, tomu se říká ořezání
(_clipping_).

Výsledek je výroba v kW. Záporné hodnoty a chybějící data se nahradí nulou.

## Příklad

Pole z lokality 2: 10 kWp, střídač 8 kW, sklon 35°, na jih, v Praze. Hodnoty jsou
spočítané funkcí z kódu. Počasí je jasná obloha podle modelu Ineichen z pvlib,
ne skutečná předpověď. Je připravené tak, jak by ho poslalo Open-Meteo:
hodnota s časem T je jasná obloha ve středu čtvrthodiny před T.

### Jedna čtvrthodina krok za krokem

Den 21. června, čtvrthodina 13:00–13:15, teplota vzduchu 25 °C:

| Krok                    | Hodnota                                              |
| ----------------------- | ---------------------------------------------------- |
| 1. Poloha slunce        | ve 13:07:30 výška 63,4°, azimut 181,8° (skoro jih)   |
| Předpověď               | GHI 861, DNI 805, DHI 142 W/m²                       |
| 2. Záření na panely     | 980 W/m²: přímé 796, z oblohy 164, od země 19        |
| 3. Teplota článků       | 25 + 980 / 31,84 = 55,8 °C                           |
| 4. Stejnosměrný výkon   | 0,98 × 10 × (1 − 0,004 × 30,8) = 8,59 kW             |
| 5. Po ztrátách          | 8,59 × 0,9 = 7,73 kW                                 |
| 6. Za střídačem         | účinnost 96,1 %, výroba **7,43 kW**                  |

Skloněné panely dostanou víc záření než vodorovná plocha, 980 proti 861 W/m².
Horko ale vezme 12 % výkonu, takže výroba je i za ideálního počasí pod výkonem
panelů. Střídač 8 kW tu neořezává.

### Celý den za jasné oblohy

| Den             | Teplota | Výroba   | Špička             | Vyrábí      |
| --------------- | ------: | -------: | ------------------ | ----------- |
| 21. června      |   25 °C | 61,2 kWh | 7,43 kW ve 13:00   | 5:30–20:30  |
| 21. března      |   10 °C | 53,5 kWh | 7,56 kW ve 12:00   | 6:30–17:45  |
| 21. prosince    |    0 °C | 33,2 kWh | 6,17 kW ve 12:00   | 8:00–15:45  |

V březnu je špička vyšší než v červnu, protože panely jsou chladnější. Jasná
obloha je horní mez: skutečné dny mají mraky a v prosinci jsou jasné dny
vzácné. Když se záření sníží na 30 %, jako při souvislé oblačnosti, vyrobí pole
21. června 19,6 kWh.

Panely v příkladu jsou nové. Co s výrobou udělá jejich věk, ukazuje další
oddíl.

## Stárnutí panelů

Panely s věkem ztrácejí výkon. Jordan a Kurtz shromáždili téměř 2 000 měření
poklesu z literatury a medián vyšel **0,5 % za rok** [[6]](#zdroje). Pozdější
studie flotil elektráren od NREL rozlišuje podnebí: v chladnějším je medián
0,48 % za rok, v teplejším 0,88 % [[7]](#zdroje). Česko patří k chladnějším,
proto model počítá s 0,5 % za rok.

### Výpočet

Nejdřív se zjistí, jak jsou panely staré:

$$
\text{stáří} = \frac{\text{dnes} - \text{uvedeno do provozu}}{365\ \text{dní}}
$$

Rok má v celém systému 365 dní, stejně jako u [zdraví baterie](zdravi-baterie.md).
Přestupné roky se zanedbávají, za deset let to dělá chybu 2,5 dne.

Výkon panelů pak klesá rovnoměrně:

$$
P_\text{panely} = P_\text{štítek} \times (1 - 0{,}005 \times \text{stáří})
$$

$P_\text{štítek}$ je výkon panelů zadaný u pole, tedy výkon nových panelů.
Zestárnutý výkon vstupuje do [kroku 4](#4-stejnosměrný-výkon-panelů) místo něj.
Zbytek výpočtu se nemění.

Stárne jen výkon panelů. Výkon střídače zůstává stejný, takže střídač, který
dřív ořezával, ořezává méně a část poklesu skryje.

Stáří se počítá k dnešku a platí pro celou predikci. Za dva dny se výkon změní
o 0,003 %, rozlišovat to po čtvrthodinách nemá smysl.

Datum uvedení do provozu nesmí být v budoucnosti. U polí založených před touto
změnou se doplní den, kdy bylo pole v systému založeno. Skutečné datum je
potřeba opravit na stránce **Zařízení**.

### Příklad stárnutí

Pole z lokality 2 (10 kWp, střídač 8 kW), jasný den 21. června jako výše:

| Stáří   | Výkon panelů | Výroba   | Pokles proti novým |
| ------: | -----------: | -------: | -----------------: |
| nové    |    10,00 kWp | 61,2 kWh |                  – |
| 1 rok   |     9,95 kWp | 60,9 kWh |              0,5 % |
| 5 let   |     9,75 kWp | 59,7 kWh |              2,5 % |
| 10 let  |     9,50 kWp | 58,1 kWh |              5,0 % |
| 20 let  |     9,00 kWp | 55,1 kWh |             10,0 % |
| 25 let  |     8,75 kWp | 53,5 kWh |             12,5 % |

Výroba klesá stejně jako výkon panelů, protože střídač 8 kW tu neořezává.

Se střídačem 6 kW by stejné pole 21. června ořezávalo. Nové by vyrobilo
56,35 kWh, po deseti letech 54,98 kWh, tedy jen o 2,4 % méně. V poledne
panely i po deseti letech dodají víc, než střídač pustí dál, takže pokles je
vidět jen ráno a večer. V prosinci, kdy střídač skoro neořezává, je pokles
4,6 %.

## Kdy se počítá

| Co                    | Kdy                                                        |
| --------------------- | ---------------------------------------------------------- |
| Stažení počasí        | každou hodinu v celou                                      |
| Výpočet výroby        | každou hodinu v 10 minut, pro všechna pole všech lokalit   |
| Okamžitý přepočet     | po založení lokality nebo pole a na vyžádání z přehledu    |

Počítá se vždy dnešek a zítřek podle českého kalendáře, stejné okno, se kterým
pracuje plán a přehled. Výsledek se ukládá po polích do tabulky
`pv_generation_forecast` a pro lokalitu se sčítá při čtení.

## Proč záleží na posunu o čtvrthodinu

Dřívější verze záření neposouvala a hodnotu s časem 12:15 počítala jako
čtvrthodinu 12:15–12:30. Celá výroba tak byla **o čtvrthodinu opožděná**. Denní
výroba je stejná, rozdíl je vidět ráno a večer, kdy se výroba rychle mění. Pro
pole z příkladu 21. června:

| Čtvrthodina | Bez posunu | S posunem |
| ----------- | ---------: | --------: |
| 7:00        |    0,74 kW |   0,97 kW |
| 8:00        |    2,29 kW |   2,57 kW |
| 19:00       |    1,04 kW |   0,81 kW |
| 20:00       |    0,23 kW |   0,16 kW |

Bez posunu systém ráno výrobu podceňoval a večer přeceňoval, na 10 kWp asi
o 0,2–0,3 kW. Plán baterie tak čekal přebytek o čtvrthodinu později, než
skutečně přišel. Porovnání na skutečné předpovědi potvrdilo, že nová výroba je
stará posunutá o jednu čtvrthodinu dřív, s rozdílem nejvýš 0,04 kW od posunu
polohy slunce na střed.

## Kde v kódu

| Co                       | Kde                                                                                                             |
| ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Výpočet výroby           | `simulate_pv_generation` v [simulation/pv_model.py](../../server/src/simulation/pv_model.py)                    |
| Koeficienty a ztráty     | `GAMMA_PDC`, `ETA_INV_NOM`, `DC_LOSSES` tamtéž                                                                  |
| Posun záření             | `label_radiation_by_step_start` tamtéž                                                                          |
| Stárnutí panelů          | `aged_power_kwp` a `DEGRADATION_PER_YEAR` tamtéž                                                                |
| Stáří zařízení           | `years_in_service` v [devices/age.py](../../server/src/devices/age.py)                                          |
| Datum uvedení do provozu | `commissioned_on` u `PVDevice` v [devices/models.py](../../server/src/devices/models.py)                        |
| Načtení počasí a uložení | `SimulationService.simulate_pv_device` v [simulation/service.py](../../server/src/simulation/service.py)        |
| Pravidelný výpočet       | `forecast_pv_generation_task` v [simulation/tasks.py](../../server/src/simulation/tasks.py)                     |
| Okamžitý přepočet        | `ForecastRefreshService` v [forecasts/refresh.py](../../server/src/forecasts/refresh.py)                        |
| Stažení počasí           | `WeatherClient` v [weather/client.py](../../server/src/weather/client.py)                                       |
| Rozvrh úloh              | `fetch-weather-forecasts`, `forecast-pv-generation` v [core/celery_app.py](../../server/src/core/celery_app.py) |

Testy v [tests/test_pv_model.py](../../server/tests/test_pv_model.py) ověřují
posun záření a příklady z tohoto dokumentu.

## Předpoklady a omezení

- **Výroba je jen tak dobrá jako předpověď počasí.** Nejistá je hlavně
  oblačnost. Výpočet sám o počasí nic neví, jen přepočítává předpověď.
- **Rychlost větru je stálá, 1 m/s.** Vítr panely chladí. Za větrného dne jsou
  panely chladnější a vyrábějí víc, než model počítá.
- **Stínění ani sníh se nepočítají.**
- **Stárnutí je stejné pro všechny panely a rovnoměrné.** Skutečné tempo se
  liší podle výrobce a technologie. Nové panely navíc často ztratí víc hned v
  prvním roce a model to nerozlišuje.
- **Ztráty 10 % jsou odhad** a jsou stejné pro všechny instalace.
- **Odrazivost země je stálá, 0,25.** Sníh odráží mnohem víc.
- **Vzduch je teplota 2 m nad zemí**, ne teplota u střechy.
- **Výroba se neměří.** Skutečný střídač systém nepřipojuje, takže předpověď nejde
  průběžně porovnat se skutečností a opravit.

## Zdroje

1. ANDERSON, K. S. et al. [pvlib python: 2023 project update](https://doi.org/10.21105/joss.05994).
   Journal of Open Source Software, 8(92), 5994, 2023. Výchozí hodnoty modelů
   jsou z dokumentace pvlib 0.16.
2. Open-Meteo: [Weather Forecast API](https://open-meteo.com/en/docs). Tabulka
   „15-Minutely Parameter Definition“: záření je průměr za předchozích
   15 minut, pro střední Evropu z modelů ICON-D2 a AROME.
3. PEREZ, R. et al. [Modeling daylight availability and irradiance components from direct and global irradiance](https://doi.org/10.1016/0038-092X(90)90055-H).
   Solar Energy, 44(5), 271–289, 1990.
4. FAIMAN, D. [Assessing the outdoor operating temperature of photovoltaic modules](https://doi.org/10.1002/pip.813).
   Progress in Photovoltaics, 16(4), 307–315, 2008.
5. DOBOS, A. P. [PVWatts Version 5 Manual](https://doi.org/10.2172/1158421).
   NREL, Technical Report NREL/TP-6A20-62641, 2014. Model výkonu, křivka
   účinnosti střídače a výchozí ztráty.
6. JORDAN, D. C.; KURTZ, S. R. [Photovoltaic Degradation Rates – An Analytical Review](https://www.nrel.gov/docs/fy13osti/56690.pdf).
   Progress in Photovoltaics, 21(1), 12–29, 2013. Medián poklesu téměř
   2 000 měření je 0,5 % za rok.
7. JORDAN, D. C. et al. [Photovoltaic fleet degradation insights](https://www.nrel.gov/docs/fy22osti/81314.pdf).
   NREL, 2022. Medián poklesu 0,48 % za rok v chladnějším podnebí a 0,88 % v
   teplejším.
