# Úkolníček

## Vyhodnocení (chybějící kapitola práce)

Implementace stojí, vyhodnocení ne. Úspory, které aplikace ukazuje, jsou ze
simulace za dobu, kdy běžela. V tabulce `ote_spot_price` je přitom **historie
spotových cen od 10. 7. 2026**, takže všechno níž jde udělat bez jediného čidla.

- [ ] **Zpětný test** – přehrát plánem každý uplynulý den a spočítat úsporu za
      celé období. Výstup je rozdělení, ne jedno číslo: průměr na den, nejlepší
      a nejhorší den.
- [ ] **Srovnání strategií** – pustit plán podle pravidel a plán optimalizací na
      stejných historických vstupech. Odpovídá na otázku, o kolik je optimalizace
      lepší než jednoduché pravidlo.
- [ ] **Citlivostní analýza** – jak se úspora mění s kapacitou baterie,
      s účinností a s výší distribučních poplatků. Odpovídá na „vyplatí se
      baterie", což je praktičtější otázka než „je plán optimální".

## Provoz

- [ ] **Automatické zálohy Postgresu** – zatím jen ruční `pg_dump` (29. 9. 2026,
      před přechodem na TimescaleDB). Jediný dluh, který může zničit všechno
      naráz; s rostoucí historií roste i sázka.
- [ ] **Ukládat snímek plánu** – provedené čtvrthodiny se už ukládají do
      `site_energy_balance`, samotné plány ne. Bez snímku, například jednou denně
      po zveřejnění cen, nejde porovnat, co plán slíbil, s tím, co se stalo.

## Model a data

- [ ] **Import naměřených dat** (CSV z distribuce nebo z portálu výrobce
      střídače) – bez skutečných hodnot nejde ověřit, jestli model sedí, ani
      odhalit špatně zadaný azimut.
- [ ] Stav baterie ze střídače místo simulovaného – vyžaduje integraci se
      střídačem.
- [ ] Střídač je modelovaný na každém poli FVE zvlášť – u východo-západní
      instalace se sdíleným měničem model nadhodnotí výkon.
- [ ] Plán řídí jen **první** baterii lokality; společné plánování víc úložišť
      (domácí, písková, elektromobil) je rozšíření.
- [ ] Predikce spotřeby zůstává tvarem hodinová – parametry modelu jsou per
      hodina dne, takže se hodnota ve čtyřech krocích opakuje. Zjemnit ji lze až
      lepším tvarem (lichoběžník místo obdélníku přes okno), ne kratším krokem.

## Aplikace

- [ ] Role uživatele na lokalitě chybí v `SiteRead` – `VIEWER` proto vidí
      tlačítka, která mu server odmítne.
- [ ] Tarifní parametry jsou globální v `Settings`; patří na lokalitu, protože
      distributor a sazba se liší dům od domu.
- [ ] Předvolby typických spotřebičů (lednice, myčka, bojler…) – nikdo nezná
      duty cycle své lednice zpaměti.
- [ ] `pragueMarketWindow` v klientovi duplikuje `default_market_window` ze
      serveru – čistší by bylo vracet okno v odpovědi API.

## Schůzky

- [x] Uložit odhadovanou úsporu
- [x] Implementovat úrovně rizika (výběr různých úrovní [LOW, MEDIUM, HIGH nebo EXTREME]) podle kterého
      se plánuje nabíjení.
- [x] Implementovat degradaci baterie
- [x] Osvětlení
- [x] Přidat náhodu do predikce spotřeby (neomezeno žádným řežimem)
- [x] Tepelné čerpadlo (vzduch-vzduch), predikce spotřeby (teplo)
- [x] Tepelné čerpadlo pro ohřev vody (bojler s TČ), predikce spotřeby
- [x] Zahrnovat do predikce - topení v krbu (přepínač místo čerpadla)
- [ ] Studovat více jak funguje pod kapotou pvlib
- [ ] Doplnit: vytápění domu předem
- [ ] Vývojový diagram (až při psaní textu)
- [ ] Tepelná kapacita domu (na týden dopředu): progress bar, vytápět dopředu, krb
      – upřesněno: dům jako tepelná baterie. Progress bar ukazuje, jak je dům
      „nabitý“ teplem mezi minimální a maximální povolenou teplotou, stejně jako
      stav nabití baterie. Horizont **2 dny** místo týdne, protože předpověď
      počasí a ceny máme jen na dnešek a zítřek. Společně s bodem „vytápění domu
      předem“.
- [x] Baterie - stárnutí (stárnutí soláru) – upřesněno: obojí, **stárnutí
      panelů** (úbytek výkonu podle stáří pole) i **stárnutí baterie časem**
      (k dnešnímu stárnutí z cyklů). Viz
      [fve-vyroba.md](../vypocty/fve-vyroba.md#stárnutí-panelů) a
      [zdravi-baterie.md](../vypocty/zdravi-baterie.md#stárnutí-časem).
- [x] Bojler s tepelným čerpadlem: odebrat teplotu z domu (malé číslo) – viz
      [ohrev-vody.md](../vypocty/ohrev-vody.md), krok 5.
- [x] Ztráty přeměny energie (FVE) – upřesněno: v modelu už jsou (ztráty na
      straně panelů, střídač, účinnost baterie). Stačí je sepsat, viz
      [ztraty.md](../vypocty/ztraty.md).
- [x] Sepsat všechny situace, které mohou nastat (sníh - FVE nefunguje) –
      upřesněno: stačí popsat, modelovat se nemusí. Viz
      [situace.md](../vypocty/situace.md).
