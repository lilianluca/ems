import type { ErrorCode } from '@/api/errors';

/** Every error code must have a translation — missing keys fail the build. */
const errors: Record<ErrorCode, string> = {
  // --- Auth ---
  invalid_credentials: 'Nesprávný e-mail nebo heslo.',
  inactive_user: 'Účet je deaktivovaný. Kontaktujte správce.',
  invalid_token: 'Přihlášení vypršelo. Přihlaste se prosím znovu.',
  missing_token: 'Přihlášení vypršelo. Přihlaste se prosím znovu.',
  invalid_refresh_token: 'Přihlášení vypršelo. Přihlaste se prosím znovu.',
  missing_refresh_token: 'Přihlášení vypršelo. Přihlaste se prosím znovu.',

  // --- Devices ---
  device_not_found: 'Zařízení nebylo nalezeno.',
  device_type_mismatch: 'Typ zařízení neodpovídá očekávanému.',

  // --- Optimalizace ---
  no_battery_device: 'Lokalita nemá baterii, kterou by šlo řídit.',
  optimization_data_missing: 'Chybí ceny nebo predikce pro plánovaný horizont.',

  // --- OTE ---
  ote_fetch_error: 'Nepodařilo se načíst data z OTE. Zkuste to prosím později.',
  ote_fetch_too_soon: 'Data z OTE nelze načíst tak často. Zkuste to prosím později.',

  // --- Sites ---
  site_not_found: 'Lokace nebyla nalezena.',
  membership_not_found: 'Uživatel není členem této lokace.',
  insufficient_site_permissions: 'K této akci nemáte oprávnění.',
  user_already_member: 'Uživatel je již členem této lokace.',

  // --- Users ---
  user_already_exists: 'Uživatel s tímto e-mailem už existuje.',
  user_not_found: 'Uživatel nebyl nalezen.',

  // --- Weather ---
  weather_fetch_error: 'Nepodařilo se načíst data o počasí. Zkuste to prosím později.',
  weather_fetch_too_soon: 'Data o počasí nelze načíst tak často. Zkuste to prosím později.',

  // --- Generic ---
  not_found: 'Požadovaný záznam nebyl nalezen.',
  forbidden: 'K této akci nemáte oprávnění.',
  unauthorized: 'K této akci nemáte oprávnění.',
  conflict: 'Operaci nelze provést, záznam koliduje s existujícím.',
  validation_error: 'Zkontrolujte prosím zadané údaje.',
  internal_error: 'Došlo k neočekávané chybě serveru.',
};

export const cs = {
  errors,
  // Errors that have no server code.
  client: {
    network_error: 'Nepodařilo se spojit se serverem.',
  },

  validation: {
    email_required: 'E-mail je povinný.',
    email_invalid: 'Zadejte platný e-mail.',
    password_required: 'Heslo je povinné.',
    password_too_short: 'Heslo musí mít alespoň 12 znaků.',
    first_name_required: 'Jméno je povinné.',
    last_name_required: 'Příjmení je povinné.',
    site_name_required: 'Název lokality je povinný.',
    latitude_invalid: 'Zeměpisná šířka musí být mezi -90 a 90.',
    longitude_invalid: 'Zeměpisná délka musí být mezi -180 a 180.',
    owner_required: 'Vyberte vlastníka lokality.',
    device_name_required: 'Název zařízení je povinný.',
    power_positive: 'Zadejte kladné číslo.',
    tilt_invalid: 'Sklon musí být mezi 0 a 90°.',
    azimuth_invalid: 'Azimut musí být mezi 0 a 360°.',
    percent_invalid: 'Zadejte hodnotu v procentech.',
    cycle_life_invalid: 'Zadejte kladné celé číslo.',
    date_invalid: 'Zadejte platné datum.',
    commissioned_in_future: 'Datum nesmí být v budoucnosti.',
    appliance_name_required: 'Název spotřebiče je povinný.',
    power_not_negative: 'Zadejte nezáporné číslo.',
    priority_invalid: 'Priorita musí být 1 až 4.',
    hour_invalid: 'Zadejte hodinu 0 až 23.',
    minutes_invalid: 'Zadejte počet minut (alespoň 1).',
    minutes_range: 'Horní mez musí být alespoň tak velká jako dolní.',
    window_bounds_equal: 'Začátek a konec okna se musí lišit.',
    window_required: 'Přidejte alespoň jedno časové okno.',
    lighting_power_max: 'Zadejte nejvýše 10 000 W.',
    temperature_invalid: 'Zadejte platnou teplotu.',
    heating_temperatures_range: 'Vnitřní teplota musí být vyšší než výpočtová venkovní.',
    occupants_invalid: 'Zadejte celé číslo od 0 do 20.',
    cop_invalid: 'Zadejte kladné číslo z technického listu.',
    uses_invalid: 'Zadejte alespoň jedno spuštění.',
    state_of_charge_range: 'Maximální nabití musí být vyšší než minimální.',
  },

  auth: {
    login_title: 'Přihlášení',
    login_description: 'Zadejte své přihlašovací údaje.',
    email: 'E-mail',
    email_placeholder: 'jmeno@firma.cz',
    password: 'Heslo',
    submit: 'Přihlásit se',
    submitting: 'Přihlašuji…',
  },

  users: {
    new: 'Nový uživatel',
    empty: 'Zatím tu nejsou žádní uživatelé.',
    pagination: '{{from}}–{{to}} z {{total}}',
    previous: 'Předchozí',
    next: 'Další',

    column_name: 'Jméno',
    column_email: 'E-mail',
    column_role: 'Role',
    column_status: 'Stav',
    column_created: 'Vytvořen',

    role_admin: 'Správce',
    role_user: 'Uživatel',
    status_active: 'Aktivní',
    status_inactive: 'Deaktivovaný',

    create_title: 'Nový uživatel',
    create_description: 'Heslo zvolte a předejte ho uživateli bezpečnou cestou.',
    first_name: 'Jméno',
    last_name: 'Příjmení',
    email: 'E-mail',
    password: 'Heslo',
    role: 'Role',
    submit: 'Vytvořit uživatele',
    submitting: 'Vytvářím…',
    cancel: 'Zrušit',
    created: 'Uživatel {{email}} byl vytvořen.',
  },

  sites: {
    new: 'Nová lokalita',
    empty: 'Zatím tu nejsou žádné lokality.',
    pagination: '{{from}}–{{to}} z {{total}}',
    previous: 'Předchozí',
    next: 'Další',

    column_name: 'Název',
    column_coordinates: 'Souřadnice',
    column_created: 'Vytvořena',
    column_actions: 'Akce',

    delete: 'Smazat',
    delete_title: 'Smazat lokalitu {{name}}?',
    delete_description:
      'Smažou se i všechna členství, zařízení, spotřebiče a data lokality – počasí, predikce a historie stavu baterie. Akci nelze vrátit.',
    deleted: 'Lokalita {{name}} byla smazána.',
    cancel: 'Zrušit',

    create_title: 'Nová lokalita',
    create_description: 'Souřadnice se používají pro předpověď počasí a výroby FVE.',
    name: 'Název',
    latitude: 'Zeměpisná šířka',
    longitude: 'Zeměpisná délka',
    owner: 'Vlastník',
    select_owner: 'Vyberte vlastníka',
    submit: 'Vytvořit lokalitu',
    submitting: 'Vytvářím…',
    created: 'Lokalita {{name}} byla vytvořena.',
  },

  chart: {
    now: 'Teď',
    today: 'Dnes',
    tomorrow: 'Zítra',
  },

  ote: {
    title: 'Spotová cena elektřiny',
    description: 'Denní trh OTE, čtvrthodinové bloky. Dnešek a zítřek.',
    price: 'Cena',
    unit_czk: 'Kč/MWh',
    unit_eur: '€/MWh',
    currency: 'Měna',
    currency_czk: 'CZK',
    currency_eur: 'EUR',
    current: 'Aktuální cena',
    cheapest: 'Nejlevnější blok',
    priciest: 'Nejdražší blok',
    tomorrow_pending: 'Zítřejší ceny se zveřejňují odpoledne, až proběhne aukce denního trhu.',
    empty: 'Zatím nejsou k dispozici žádné ceny.',
    load_error: 'Ceny se nepodařilo načíst.',
  },

  appliances: {
    new: 'Nový spotřebič',
    empty: 'Pro tuto lokalitu zatím nejsou zadané žádné spotřebiče.',

    name: 'Název',
    name_placeholder: 'Lednice',
    power: 'Příkon',
    standby_power: 'Pohotovostní příkon',
    behavior: 'Chování',
    priority: 'Priorita',
    priority_1: 'Nezbytné',
    priority_2: 'Důležité',
    priority_3: 'Běžné',
    priority_4: 'Komfortní',
    priority_hint_1: 'Běží v každém režimu úspor. Lednice, router.',
    priority_hint_2: 'Vypne ho jen extrémní režim úspor. Vaření, osvětlení.',
    priority_hint_3: 'Vypne ho velmi úsporný a extrémní režim. Pračka, myčka.',
    priority_hint_4: 'Vypne ho každý režim kromě běžného. Televize, herní konzole.',
    off_in_mode: 'Vypnutý v režimu {{mode}}',
    cycle: 'Cyklus',
    cycle_value: 'běh {{activeMin}}–{{activeMax}} min, klid {{standbyMin}}–{{standbyMax}} min',
    active_min: 'Běh od (min)',
    active_max: 'Běh do (min)',
    standby_min: 'Klid od (min)',
    standby_max: 'Klid do (min)',
    max_uses: 'Max. spuštění za okno',

    windows: 'Časová okna',
    add_window: 'Přidat okno',
    remove_window: 'Odebrat okno',
    window_from: 'Od (h)',
    window_to: 'Do (h)',
    window_probability: 'Pravděpodobnost (%)',
    window_duration_min: 'Délka od (min)',
    window_duration_max: 'Délka do (min)',

    behavior_constant: 'Stálý odběr',
    behavior_cyclic: 'Cyklický',
    behavior_scheduled: 'Plánovaný',
    behavior_on_demand: 'Na vyžádání',
    behavior_hint_constant: 'Běží pořád se stejným příkonem — třeba router nebo oběhové čerpadlo.',
    behavior_hint_cyclic: 'Střídá běh a klid — typicky lednice nebo mraznička.',
    behavior_hint_scheduled: 'Běží v daných časových oknech — třeba bojler nebo nabíjení auta.',
    behavior_hint_on_demand: 'Spouští ho člověk v rámci okna — myčka, pračka, trouba.',

    hint_power: 'Ve wattech = {{kw}} kW. Pozor, jinde v aplikaci jsou kilowatty.',
    hint_power_empty: 'Ve wattech. Pozor, jinde v aplikaci jsou kilowatty.',
    hint_windows:
      'Predikce rozprostře očekávanou dobu běhu přes celé okno, takže v grafu uvidíte plochý odběr, ne špičku. Okno přes půlnoc zapište jako 22 → 6; „do půlnoci“ je 0.',

    create_title: 'Nový spotřebič',
    edit_title: 'Úprava spotřebiče',
    form_description: 'Hodnoty najdete na štítku spotřebiče nebo v jeho návodu.',

    edit: 'Upravit',
    delete: 'Smazat',
    delete_title: 'Smazat spotřebič {{name}}?',
    delete_description: 'Predikce spotřeby se přepočítá bez něj. Akci nelze vrátit.',
    deleted: 'Spotřebič {{name}} byl smazán.',
    created: 'Spotřebič {{name}} byl vytvořen.',
    updated: 'Spotřebič {{name}} byl upraven.',
    submit: 'Uložit',
    submitting: 'Ukládám…',
    cancel: 'Zrušit',
  },

  devices: {
    add_pv: 'Přidat FVE',
    add_battery: 'Přidat baterii',
    add_heat_pump: 'Přidat čerpadlo',
    add_water_heater: 'Přidat bojler',
    empty: 'Pro tuto lokalitu zatím nejsou zadaná žádná zařízení.',

    type_pv: 'Fotovoltaika',
    type_battery: 'Baterie',
    type_heat_pump: 'Tepelné čerpadlo',
    type_water_heater: 'Bojler s tepelným čerpadlem',

    name: 'Název',
    pv_name_placeholder: 'Střecha jih',
    battery_name_placeholder: 'Domácí baterie',
    heat_pump_name_placeholder: 'Tepelné čerpadlo obývák',

    cop_at_minus_7: 'COP při −7 °C',
    cop_at_2: 'COP při 2 °C',
    cop_at_7: 'COP při 7 °C',
    cop_at_12: 'COP při 12 °C',
    max_heat_power: 'Max. tepelný výkon',
    hint_cop:
      'Z technického listu: řádky „Tj = −7 °C“ až „Tj = 12 °C“, hodnota COPd pro průměrné klima.',
    hint_max_heat_power: 'Z technického listu: řádek „Tj = operating limit“, hodnota Pdh.',

    water_heater_name_placeholder: 'Bojler ve sklepě',
    water_heater_cop: 'COP',
    water_heater_heat_power: 'Topný výkon',
    hint_water_heater_cop:
      'Z technického listu, podle EN 16147. Vyberte teplotu vzduchu podle místnosti, kde bojler stojí: A15 pro sklep, A20 pro vytápěný prostor.',
    hint_water_heater_heat_power: 'Z technického listu: tepelný výkon tepelného čerpadla bojleru.',
    water_heater_in_heated_space: 'Stojí ve vytápěném prostoru',
    hint_water_heater_in_heated_space:
      'Bojler bere teplo ze vzduchu v domě a v topné sezóně ho musí nahradit tepelné čerpadlo. Vypněte, stojí-li ve sklepě nebo v garáži.',

    installed_power: 'Výkon panelů',
    inverter_power: 'Výkon střídače',
    tilt: 'Sklon',
    azimuth: 'Azimut',
    capacity: 'Kapacita',
    max_charge_power: 'Max. nabíjecí výkon',
    max_discharge_power: 'Max. vybíjecí výkon',
    min_soc: 'Minimální nabití',
    max_soc: 'Maximální nabití',
    efficiency: 'Účinnost cyklu',
    cycle_life: 'Životnost',
    cycles_unit: 'cyklů',
    usable_range: 'Využitelný rozsah',
    commissioned_on: 'Uvedeno do provozu',
    hint_commissioned_on_pv:
      'Panely ztrácejí asi 0,5 % výkonu ročně. Predikce výroby počítá s výkonem, jaký mají dnes.',
    hint_commissioned_on_battery:
      'Baterie stárne i nepoužívaná, asi o 1,5 % kapacity ročně. Zdraví baterie to započítá k opotřebení z cyklů.',

    hint_kwp: 'Špičkový výkon panelů v kWp podle projektu.',
    hint_inverter: 'Bývá o něco nižší než výkon panelů.',
    hint_tilt: '0° vodorovně, 90° svisle. Šikmá střecha obvykle 30–45°.',
    hint_azimuth: '0° sever, 90° východ, 180° jih, 270° západ.',
    hint_cycle_life:
      'Počet plných cyklů, po kterém má baterie 80 % původní kapacity. Výrobce ho uvádí v datovém listu, obvykle 3 000–8 000.',
    hint_soc:
      'Baterie se necykluje mezi nulou a plným nabitím. Využitelná energie je kapacita × (max − min), a část se navíc ztratí při nabíjení a vybíjení. Hodnoty najdete v datovém listu.',

    compass_north: 'sever',
    compass_northeast: 'severovýchod',
    compass_east: 'východ',
    compass_southeast: 'jihovýchod',
    compass_south: 'jih',
    compass_southwest: 'jihozápad',
    compass_west: 'západ',
    compass_northwest: 'severozápad',

    pv_create_title: 'Nová fotovoltaika',
    pv_edit_title: 'Úprava fotovoltaiky',
    pv_description: 'Lokalita může mít víc polí — pro každou orientaci střechy jedno.',
    battery_create_title: 'Nová baterie',
    battery_edit_title: 'Úprava baterie',
    battery_description: 'Kapacita je v kWh, výkony v kW.',
    heat_pump_create_title: 'Nové tepelné čerpadlo',
    heat_pump_edit_title: 'Úprava tepelného čerpadla',
    heat_pump_description:
      'Čerpadlo vzduch-vzduch, často prodávané jako klimatizace s funkcí topení. Do predikce spotřeby se započítá jen první čerpadlo lokality a tepelná ztráta nastavená v kartě Dům na stránce Nastavení.',
    water_heater_create_title: 'Nový bojler',
    water_heater_edit_title: 'Úprava bojleru',
    water_heater_description:
      'Zásobník teplé vody s tepelným čerpadlem. Spotřeba vody se odvodí z počtu osob v kartě Dům na stránce Nastavení. Do predikce se započítá jen první bojler lokality. Nezadávejte ho zároveň jako spotřebič, jinak se ohřev vody započítá dvakrát.',

    edit: 'Upravit',
    delete: 'Smazat',
    delete_title: 'Smazat zařízení {{name}}?',
    delete_description:
      'Smažou se i predikce a historie stavu spočítané pro toto zařízení. Akci nelze vrátit.',
    deleted: 'Zařízení {{name}} bylo smazáno.',
    created: 'Zařízení {{name}} bylo vytvořeno.',
    updated: 'Zařízení {{name}} bylo upraveno.',
    submit: 'Uložit',
    submitting: 'Ukládám…',
    cancel: 'Zrušit',
  },

  optimization: {
    title: 'Plán řízení baterie',
    description:
      'Kladné hodnoty znamenají, že baterie dodává do domu, záporné že se nabíjí. Vypočítáno ze spotových cen a predikcí.',
    battery: 'Baterie',
    saved_today: 'Dnes ušetřeno',
    savings: 'Odhadovaná úspora plánu',
    baseline_cost: 'Náklad bez řízení',
    planned_cost: 'Náklad s plánem',
    charging: 'Nabíjení',
    discharging: 'Vybíjení',
    idle: 'Nečinná',
    state_of_charge: 'stav nabití',
    unit_money: 'Kč',
  },

  battery_state: {
    title: 'Stav baterie',
    description: 'Poslední zaznamenaný stav nabití zařízení {{name}}.',
    state_of_charge: 'Stav nabití',
    stored_energy: 'Uložená energie',
    setpoint: 'Právě',
    meter_label: 'Stav nabití baterie {{name}}',
    measured_at: 'Zaznamenáno {{time}}',
    stale: 'Zaznamenáno {{time}}. Hodnota může být zastaralá.',
    empty: 'Pro tuto baterii zatím není zaznamenaný žádný stav nabití.',
    health: 'Zdraví baterie',
    cycles: 'Počet cyklů',
    outlook: 'Do 80 % zdraví',
    outlook_hint: 'při tempu za poslední rok',
  },

  forecasts: {
    title: 'Predikce výroby a spotřeby',
    description:
      'Model pro tuto lokalitu ve čtvrthodinovém kroku. Jde o předpověď, ne o naměřené hodnoty.',
    generation: 'Výroba FVE',
    consumption: 'Spotřeba',
    expected_generation: 'Předpokládaná výroba',
    expected_consumption: 'Předpokládaná spotřeba',
    empty: 'Pro tuto lokalitu zatím nejsou k dispozici žádné predikce.',
    load_error: 'Predikce se nepodařilo načíst.',
    refresh: 'Přepočítat predikce',
    refreshed: 'Predikce přepočítány: výroba {{generation}} bodů, spotřeba {{consumption}} bodů.',
    refreshed_without_pv:
      'Predikce spotřeby přepočítána. Lokalita nemá fotovoltaiku, takže výroba se nepočítá.',
  },

  my_sites: {
    title: 'Moje lokality',
    empty_title: 'Zatím nemáte přiřazenou žádnou lokalitu.',
    empty_description: 'Požádejte správce, aby vás k lokalitě přidal.',
  },

  settings: {
    save: 'Uložit',
    saving: 'Ukládám…',
    details_title: 'Obecné',
    details_description: 'Podle souřadnic se stahuje předpověď počasí pro výrobu fotovoltaiky.',
    details_saved: 'Lokalita {{name}} byla uložena.',
    saving_mode_title: 'Režim úspor',
    saving_mode_description:
      'Jak moc je domácnost ochotná omezit spotřebu. Přísnější režim vypne spotřebiče s nižší prioritou.',
    saving_mode_saved: 'Režim úspor nastaven na {{mode}}. Predikce spotřeby je přepočítaná.',
    saving_mode_note:
      'Systém spotřebiče neovládá. Režim ukazuje, co by domácnost ušetřila, kdyby vypnuté spotřebiče nepoužívala. Prioritu spotřebičů nastavíte na stránce Spotřebiče.',
    house_title: 'Dům',
    house_description:
      'Svítí se, když je někdo doma a venku je tma. Kdy je tma, se počítá z polohy slunce podle souřadnic lokality. Svícení vypne jen extrémní režim úspor.',
    house_saved: 'Nastavení domu bylo uloženo. Predikce spotřeby je přepočítaná.',
    lighting_power: 'Výkon osvětlení (W)',
    lighting_power_hint: 'Součet příkonů světel, která večer obvykle svítí zároveň.',
    heating_title: 'Vytápění tepelným čerpadlem',
    heating_hint:
      'Tepelnou ztrátu uvádí výpočet od projektanta nebo topenáře. Zadejte jen část domu, kterou čerpadlo vytápí. Nula znamená, že se čerpadlo nepočítá. Samotné čerpadlo přidáte na stránce Zařízení.',
    heat_loss: 'Tepelná ztráta (kW)',
    design_outdoor_temp: 'Výpočtová venkovní teplota (°C)',
    indoor_temp: 'Vnitřní teplota (°C)',
    fireplace_heating: 'Topí se krbem',
    fireplace_heating_hint:
      'Například když tepelné čerpadlo nefunguje. Dokud je zapnuté, čerpadlo se do predikce spotřeby nepočítá. Dřevo se do nákladů nezapočítává.',
    occupants: 'Počet osob',
    occupants_hint:
      'Kolik lidí v domácnosti žije. Určuje spotřebu teplé vody, pokud má lokalita bojler s tepelným čerpadlem.',
    occupancy: 'Kdy je někdo doma',
    occupancy_hint:
      'Hodiny, kdy je někdo doma a vzhůru, stejné pro všechny dny. Okno může přecházet přes půlnoc, například 22 až 1.',
  },

  saving_mode: {
    low: 'Běžný',
    medium: 'Úsporný',
    high: 'Velmi úsporný',
    extreme: 'Extrémní',
    hint_low: 'Běží všechny spotřebiče, jako bez režimu úspor.',
    hint_medium: 'Vypnou se komfortní spotřebiče, třeba televize.',
    hint_high: 'Vypne se i pračka nebo myčka. Běží jen nezbytné a důležité spotřebiče.',
    hint_extreme: 'Běží jen nezbytné spotřebiče, třeba lednice a router.',
    running: 'Běží: {{priorities}}',
  },

  savings: {
    history_title: 'Historie úspor',
    history_description:
      'Co baterie a režim úspor ušetřily v čtvrthodinách, které už proběhly. Zatím ze simulace podle predikcí, ne z měření.',
    month_total: 'Ušetřeno za měsíc',
    daily_average: 'Průměr na den',
    best_day: 'Nejlepší den',
    since_start: 'Od začátku provozu',
    since: 'od {{date}}',
    previous_month: 'Předchozí měsíc',
    next_month: 'Další měsíc',
    empty: 'V tomto měsíci zatím baterie nemá zaznamenaný žádný krok.',
    saved: 'Úspora',
    by_battery: 'Ušetřeno baterií',
    by_restriction: 'Ušetřeno omezením',
    split: 'z toho baterií {{battery}}, omezením {{restriction}}',
    baseline_cost: 'Náklad bez baterie',
    cost: 'Náklad s baterií',
    unplanned: 'Neplánovaná spotřeba',
    partial_day: 'Neúplný den: {{steps}} z {{total}} čtvrthodin',
    partial_note:
      'Světlejší sloupce jsou dny, kdy simulace nezaznamenala všechny čtvrthodiny – jejich úspora je neúplná.',
  },

  nav: {
    dashboard: 'Přehled',
    savings: 'Úspory',
    devices: 'Zařízení',
    appliances: 'Spotřebiče',
    settings: 'Nastavení',
    users: 'Uživatelé',
    sites: 'Lokality',
    select_site: 'Vyberte lokalitu',
    manage_sites: 'Správa lokalit',
    group_monitoring: 'Monitoring',
    group_configuration: 'Konfigurace',
    group_administration: 'Správa',
    logout: 'Odhlásit se',
    language: 'Jazyk',
    theme: 'Vzhled',
  },

  theme: {
    light: 'Světlý',
    dark: 'Tmavý',
    system: 'Systémový',
  },
} as const;
