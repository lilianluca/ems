# Situace, které mohou nastat

Co se stane, když skutečnost nejde podle předpovědi nebo něco přestane
fungovat. Systém tyto situace nemodeluje. Dokument jen popisuje, co v nich
udělá dnes a co by bylo potřeba, aby je zvládl lépe.

U všech situací platí jedna věc: **systém nic neměří.** Nepřipojuje skutečný
střídač, baterii ani elektroměr. [Simulace](simulace.md) bere předpověď výroby
a spotřeby jako skutečnost a přidává k ní jen
[náhodnou spotřebu](nahodna-spotreba.md). Situace, které předpověď nezná, se
proto v aplikaci vůbec neprojeví, přestože by ve skutečném domě změnily výrobu,
spotřebu i úspory.

## Počasí

### Sníh na panelech

- **Co se stane:** zasněžené panely nevyrobí skoro nic, dokud sníh neroztaje
  nebo nesjede.
- **Co udělá systém:** nic o tom neví. Předpověď počasí udává záření, ne sníh na
  střeše, takže [výroba](fve-vyroba.md) vyjde jako za čistých panelů. Plán čeká
  přebytek, který nepřijde, a simulace ho započítá, jako by přišel. Odrazivost
  země je stálá 0,25, i když sníh kolem domu odráží mnohem víc.
- **Co by pomohlo:** stahovat z Open-Meteo i výšku sněhu a při sněhu výrobu
  snížit, nebo měřit skutečnou výrobu střídače.

### Předpověď počasí se mýlí

- **Co se stane:** mraky přijdou dřív, později nebo vůbec. Výroba je jiná, než
  plán čekal.
- **Co udělá systém:** počasí i výrobu přepočítá každou hodinu a plán se počítá
  znovu každou čtvrthodinu. Do hodiny tedy pracuje s novou předpovědí. Chybu
  uvnitř té hodiny nepozná, protože skutečnou výrobu neměří.
- **Co by pomohlo:** měřit výrobu a porovnávat ji s předpovědí.

### Dlouhé zatažené období

- **Co se stane:** v zimě i několik dní skoro žádný přebytek.
- **Co udělá systém:** [plán podle pravidel](plan-rule-based.md) nabíjí jen z
  přebytku, takže baterie stojí u spodní meze a dům bere elektřinu ze sítě. To
  je správně, jen baterie nic neušetří.
- **Co by pomohlo:** nabíjet ze sítě v levných hodinách, což má řešit plán
  optimalizací.

### Velké horko

- **Co se stane:** panely jsou horké a vyrábějí méně. Dům se přehřívá.
- **Co udělá systém:** pokles výroby horkem počítá, viz
  [ztráty](ztraty.md). Chlazení tepelným čerpadlem nezná: nad 15 °C venku
  počítá s nulovou spotřebou čerpadla.
- **Co by pomohlo:** model chlazení podobný modelu vytápění.

### Mráz, na který čerpadlo nestačí

- **Co se stane:** pod určitou teplotou tepelné čerpadlo neubrání dům ani na
  plný výkon.
- **Co udělá systém:** spotřebu čerpadla omezí jeho maximálním výkonem, viz
  [tepelné čerpadlo](tepelne-cerpadlo.md). Chybějící teplo nepočítá: nezjistí,
  že dům chladne, ani nepřidá spotřebu jiného zdroje.
- **Co by pomohlo:** záložní zdroj tepla, například elektrokotel, v predikci
  spotřeby.

## Síť a ceny

### Výpadek sítě

- **Co se stane:** dům je bez proudu, pokud střídač neumí ostrovní provoz z
  baterie.
- **Co udělá systém:** počítá s tím, že síť je vždy k dispozici. Plán i bilance
  dál počítají s odběrem ze sítě a dodávkou do ní.
- **Co by pomohlo:** držet v baterii zálohu pro výpadek. To dnes jde jen ručně,
  zvednutím spodní meze nabití.

### Záporné ceny

- **Co se stane:** za dodávku do sítě se platí.
- **Co udělá systém:** záporné ceny počítá doslova, viz [ceny](ceny.md), takže
  v úsporách se platba projeví. Plán podle pravidel ale ceny k rozhodování
  nepoužívá a přebytek do sítě pošle i tehdy.
- **Co by pomohlo:** v hodinách se zápornou cenou přebytek uložit do baterie
  nebo omezit výrobu, což má zohlednit plán optimalizací.

### Zítřejší ceny nejsou

- **Co se stane:** OTE zveřejňuje ceny na zítřek odpoledne. Občas je zveřejní
  později nebo je jejich služba nedostupná.
- **Co udělá systém:** zkouší ceny stáhnout každých 30 minut. Do té doby plán
  končí půlnocí. Čtvrthodina bez ceny se neocení: baterie stojí a bilance
  nevznikne, viz [simulace](simulace.md#co-když-něco-chybí). Den, který OTE
  přestane nabízet, už stáhnout nejde.
- **Co by pomohlo:** záložní zdroj cen nebo odhad ceny z předchozích dní.

### Přípojka by se přetížila

- **Co se stane:** dům, baterie a nabíjení dohromady by odebraly víc, než
  přípojka unese.
- **Co udělá systém:** baterie v té čtvrthodině stojí, viz
  [simulace](simulace.md#co-když-něco-chybí).

## Zařízení

### Porucha baterie nebo střídače

- **Co se stane:** baterie nenabíjí ani nevybíjí, nebo fotovoltaika nevyrábí.
- **Co udělá systém:** nic o tom neví. Simulace předpokládá, že baterie udělá,
  co plán řekne, a fotovoltaika vyrobí, co předpověď slibuje.
- **Co by pomohlo:** číst stav ze skutečného střídače a při chybě přestat
  plánovat.

### Opotřebená baterie

- **Co se stane:** baterie pojme méně energie.
- **Co udělá systém:** počítá to, viz [zdraví baterie](zdravi-baterie.md). Plán
  pracuje se zmenšenou kapacitou.

### Topí se krbem

- **Co se stane:** dům vytápí krb a tepelné čerpadlo stojí.
- **Co udělá systém:** zvládne to přepínačem, viz [krb](krb.md). Spotřeba
  čerpadla se v predikci vynechá.

## Domácnost

### Neobvyklá spotřeba

- **Co se stane:** návštěva, praní navíc, nabíjení auta.
- **Co udělá systém:** drobné odchylky pokrývá
  [náhodná spotřeba](nahodna-spotreba.md). Velký jednorázový odběr, například
  auto, nezná, pokud ho uživatel nezadá jako spotřebič.
- **Co by pomohlo:** měřit spotřebu, nebo zadat auto jako spotřebič s časovým
  oknem.

### Dovolená

- **Co se stane:** dům je prázdný a spotřeba klesne.
- **Co udělá systém:** počítá s běžným dnem. Predikce spotřeby nezná víkend,
  dovolenou ani nemoc, takže spotřebu přecení.
- **Co by pomohlo:** přepínač „nikdo doma“, který vynechá spotřebiče závislé na
  lidech. Částečně poslouží [režim úspor](rezim-uspor.md).

## Systém

### Server neběží

- **Co se stane:** výpadek serveru nebo jeho restart.
- **Co udělá systém:** čtvrthodiny, kdy simulace neběžela, chybí a nedoplňují
  se. Po spuštění pokračuje od posledního stavu baterie. Je-li starší než den,
  začne od spodní meze. Úspory za ten den budou neúplné.

### Předpověď počasí nejde stáhnout

- **Co se stane:** Open-Meteo je nedostupné nebo omezuje dotazy.
- **Co udělá systém:** dál používá naposledy staženou předpověď, která pokrývá
  dnešek a zítřek, a každou hodinu zkusí stáhnout novou. Pro čtvrthodiny, na
  které stará předpověď nesahá, chybí predikce výroby a baterie v nich stojí.

### Přechod na letní a zimní čas

- **Co se stane:** den má 23 nebo 25 hodin.
- **Co udělá systém:** zvládne to. Dny se počítají podle českého kalendáře, takže
  takový den má 92 nebo 100 čtvrthodin a nic se neposune.

### Nová lokalita

- **Co se stane:** lokalita nemá žádnou historii.
- **Co udělá systém:** předpovědi spočítá hned po založení. Výhled do konce
  životnosti baterie ukáže až po prvním dni provozu.
