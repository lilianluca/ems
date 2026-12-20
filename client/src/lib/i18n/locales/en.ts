import type { ErrorCode } from '@/api/errors';

/** Every error code must have a translation — missing keys fail the build. */
const errors: Record<ErrorCode, string> = {
  // --- Auth ---
  invalid_credentials: 'Invalid email or password.',
  inactive_user: 'Account is deactivated. Please contact an administrator.',
  invalid_token: 'Session has expired. Please log in again.',
  missing_token: 'Session has expired. Please log in again.',
  invalid_refresh_token: 'Session has expired. Please log in again.',
  missing_refresh_token: 'Session has expired. Please log in again.',

  // --- Devices ---
  device_not_found: 'Device not found.',
  device_type_mismatch: 'Device type does not match the expected type.',

  // --- Optimization ---
  no_battery_device: 'The site has no battery to schedule.',
  optimization_data_missing: 'Prices or forecasts are missing for the planned horizon.',

  // --- OTE ---
  ote_fetch_error: 'Failed to fetch data from OTE. Please try again later.',
  ote_fetch_too_soon: 'Data from OTE cannot be fetched this frequently. Please try again later.',

  // --- Sites ---
  site_not_found: 'Site not found.',
  membership_not_found: 'User is not a member of this site.',
  insufficient_site_permissions: 'You do not have permission for this action.',
  user_already_member: 'User is already a member of this site.',

  // --- Users ---
  user_already_exists: 'A user with this email already exists.',
  user_not_found: 'User not found.',

  // --- Weather ---
  weather_fetch_error: 'Failed to fetch weather data. Please try again later.',
  weather_fetch_too_soon: 'Weather data cannot be fetched this frequently. Please try again later.',

  // --- Generic ---
  not_found: 'Requested record not found.',
  forbidden: 'You do not have permission for this action.',
  unauthorized: 'You do not have permission for this action.',
  conflict: 'Operation cannot be performed, record conflicts with existing one.',
  validation_error: 'Please check the entered data.',
  internal_error: 'An unexpected error occurred on the server.',
};

export const en = {
  errors,
  // Errors that have no server code.
  client: {
    network_error: 'Failed to connect to the server.',
  },

  validation: {
    email_required: 'E-mail is required.',
    email_invalid: 'Enter a valid email address.',
    password_required: 'Password is required.',
    password_too_short: 'Password must be at least 12 characters.',
    first_name_required: 'First name is required.',
    last_name_required: 'Last name is required.',
    site_name_required: 'Site name is required.',
    latitude_invalid: 'Latitude must be between -90 and 90.',
    longitude_invalid: 'Longitude must be between -180 and 180.',
    owner_required: 'Select a site owner.',
    device_name_required: 'Device name is required.',
    power_positive: 'Enter a positive number.',
    tilt_invalid: 'Tilt must be between 0 and 90°.',
    azimuth_invalid: 'Azimuth must be between 0 and 360°.',
    cycle_life_invalid: 'Enter a positive whole number.',
    date_invalid: 'Enter a valid date.',
    commissioned_in_future: 'The date cannot be in the future.',
    percent_invalid: 'Enter a percentage.',
    appliance_name_required: 'Appliance name is required.',
    power_not_negative: 'Enter a non-negative number.',
    priority_invalid: 'Priority must be between 1 and 4.',
    hour_invalid: 'Enter an hour between 0 and 23.',
    minutes_invalid: 'Enter a number of minutes (at least 1).',
    minutes_range: 'The upper bound must be at least the lower one.',
    window_bounds_equal: 'The start and end of the window must differ.',
    window_required: 'Add at least one time window.',
    lighting_power_max: 'Enter at most 10,000 W.',
    temperature_invalid: 'Enter a valid temperature.',
    heating_temperatures_range: 'The indoor temperature must be above the design outdoor one.',
    occupants_invalid: 'Enter a whole number from 0 to 20.',
    cop_invalid: 'Enter a positive number from the datasheet.',
    uses_invalid: 'Enter at least one run.',
    state_of_charge_range: 'Maximum charge must be higher than minimum charge.',
  },

  auth: {
    login_title: 'Sign in',
    login_description: 'Enter your credentials.',
    email: 'Email',
    email_placeholder: 'name@company.com',
    password: 'Password',
    submit: 'Sign in',
    submitting: 'Signing in…',
  },

  users: {
    new: 'New user',
    empty: 'No users yet.',
    pagination: '{{from}}–{{to}} of {{total}}',
    previous: 'Previous',
    next: 'Next',

    column_name: 'Name',
    column_email: 'Email',
    column_role: 'Role',
    column_status: 'Status',
    column_created: 'Created',

    role_admin: 'Administrator',
    role_user: 'User',
    status_active: 'Active',
    status_inactive: 'Deactivated',

    create_title: 'New user',
    create_description: 'Choose a password and hand it over through a secure channel.',
    first_name: 'First name',
    last_name: 'Last name',
    email: 'Email',
    password: 'Password',
    role: 'Role',
    submit: 'Create user',
    submitting: 'Creating…',
    cancel: 'Cancel',
    created: 'User {{email}} has been created.',
  },

  sites: {
    new: 'New site',
    empty: 'No sites yet.',
    pagination: '{{from}}–{{to}} of {{total}}',
    previous: 'Previous',
    next: 'Next',

    column_name: 'Name',
    column_coordinates: 'Coordinates',
    column_created: 'Created',
    column_actions: 'Actions',

    delete: 'Delete',
    delete_title: 'Delete site {{name}}?',
    delete_description:
      'Its memberships, devices, appliances and data — weather, forecasts and battery state history — are deleted as well. This cannot be undone.',
    deleted: 'Site {{name}} has been deleted.',
    cancel: 'Cancel',

    create_title: 'New site',
    create_description: 'Coordinates drive the weather and PV generation forecasts.',
    name: 'Name',
    latitude: 'Latitude',
    longitude: 'Longitude',
    owner: 'Owner',
    select_owner: 'Select an owner',
    submit: 'Create site',
    submitting: 'Creating…',
    created: 'Site {{name}} has been created.',
  },

  chart: {
    now: 'Now',
    today: 'Today',
    tomorrow: 'Tomorrow',
  },

  ote: {
    title: 'Spot electricity price',
    description: 'OTE day-ahead market, quarter-hour blocks. Today and tomorrow.',
    price: 'Price',
    unit_czk: 'CZK/MWh',
    unit_eur: '€/MWh',
    currency: 'Currency',
    currency_czk: 'CZK',
    currency_eur: 'EUR',
    current: 'Current price',
    cheapest: 'Cheapest block',
    priciest: 'Priciest block',
    tomorrow_pending:
      "Tomorrow's prices are published in the afternoon, once the day-ahead auction clears.",
    empty: 'No prices available yet.',
    load_error: 'Prices could not be loaded.',
  },

  appliances: {
    new: 'New appliance',
    empty: 'No appliances configured for this site yet.',

    name: 'Name',
    name_placeholder: 'Fridge',
    power: 'Power draw',
    standby_power: 'Standby draw',
    behavior: 'Behaviour',
    priority: 'Priority',
    priority_1: 'Essential',
    priority_2: 'Important',
    priority_3: 'Normal',
    priority_4: 'Comfort',
    priority_hint_1: 'Runs in every saving mode. Fridge, router.',
    priority_hint_2: 'Only the extreme saving mode turns it off. Cooking, lighting.',
    priority_hint_3:
      'The very economical and extreme modes turn it off. Washing machine, dishwasher.',
    priority_hint_4: 'Every mode but the normal one turns it off. Television, games console.',
    off_in_mode: 'Off in {{mode}} mode',
    cycle: 'Cycle',
    cycle_value: 'runs {{activeMin}}–{{activeMax}} min, idles {{standbyMin}}–{{standbyMax}} min',
    active_min: 'Run from (min)',
    active_max: 'Run to (min)',
    standby_min: 'Idle from (min)',
    standby_max: 'Idle to (min)',
    max_uses: 'Max runs per window',

    windows: 'Time windows',
    add_window: 'Add window',
    remove_window: 'Remove window',
    window_from: 'From (h)',
    window_to: 'To (h)',
    window_probability: 'Probability (%)',
    window_duration_min: 'Duration from (min)',
    window_duration_max: 'Duration to (min)',

    behavior_constant: 'Constant draw',
    behavior_cyclic: 'Cyclic',
    behavior_scheduled: 'Scheduled',
    behavior_on_demand: 'On demand',
    behavior_hint_constant: 'Always on at the same draw — a router or a circulation pump.',
    behavior_hint_cyclic: 'Alternates running and idling — typically a fridge or a freezer.',
    behavior_hint_scheduled: 'Runs inside given windows — a boiler or car charging.',
    behavior_hint_on_demand:
      'Started by a person within a window — dishwasher, washing machine, oven.',

    hint_power: 'In watts = {{kw}} kW. Note that everything else here is in kilowatts.',
    hint_power_empty: 'In watts. Note that everything else here is in kilowatts.',
    hint_windows:
      'The forecast spreads the expected runtime across the whole window, so the chart shows a flat draw rather than a spike. Write an overnight window as 22 → 6; "until midnight" is 0.',

    create_title: 'New appliance',
    edit_title: 'Edit appliance',
    form_description: 'The values are on the appliance label or in its manual.',

    edit: 'Edit',
    delete: 'Delete',
    delete_title: 'Delete appliance {{name}}?',
    delete_description: 'The consumption forecast is recomputed without it. This cannot be undone.',
    deleted: 'Appliance {{name}} has been deleted.',
    created: 'Appliance {{name}} has been created.',
    updated: 'Appliance {{name}} has been updated.',
    submit: 'Save',
    submitting: 'Saving…',
    cancel: 'Cancel',
  },

  devices: {
    add_pv: 'Add PV array',
    add_battery: 'Add battery',
    add_heat_pump: 'Add heat pump',
    add_water_heater: 'Add water heater',
    empty: 'No devices configured for this site yet.',

    type_pv: 'Photovoltaics',
    type_battery: 'Battery',
    type_heat_pump: 'Heat pump',
    type_water_heater: 'Heat pump water heater',

    name: 'Name',
    pv_name_placeholder: 'South roof',
    battery_name_placeholder: 'Home battery',
    heat_pump_name_placeholder: 'Living room heat pump',

    cop_at_minus_7: 'COP at −7 °C',
    cop_at_2: 'COP at 2 °C',
    cop_at_7: 'COP at 7 °C',
    cop_at_12: 'COP at 12 °C',
    max_heat_power: 'Max. heat output',
    hint_cop:
      'From the datasheet: rows "Tj = −7 °C" to "Tj = 12 °C", COPd value for average climate.',
    hint_max_heat_power: 'From the datasheet: row "Tj = operating limit", Pdh value.',

    water_heater_name_placeholder: 'Basement water heater',
    water_heater_cop: 'COP',
    water_heater_heat_power: 'Heat output',
    hint_water_heater_cop:
      'From the datasheet, according to EN 16147. Pick the air temperature of the room the heater stands in: A15 for a basement, A20 for a heated space.',
    hint_water_heater_heat_power: "From the datasheet: the heater's heat pump heat output.",
    water_heater_in_heated_space: 'Stands in a heated room',
    hint_water_heater_in_heated_space:
      'The heater takes heat from the air in the house, which the heat pump has to replace during the heating season. Leave off for a cellar or garage.',

    installed_power: 'Panel power',
    inverter_power: 'Inverter power',
    tilt: 'Tilt',
    azimuth: 'Azimuth',
    capacity: 'Capacity',
    max_charge_power: 'Max charge power',
    max_discharge_power: 'Max discharge power',
    min_soc: 'Minimum charge',
    max_soc: 'Maximum charge',
    efficiency: 'Round-trip efficiency',
    cycle_life: 'Cycle life',
    cycles_unit: 'cycles',
    usable_range: 'Usable range',
    commissioned_on: 'In service since',
    hint_commissioned_on_pv:
      'Panels lose about 0.5 % of their power a year. The generation forecast uses the power they have today.',
    hint_commissioned_on_battery:
      'A battery ages even unused, by about 1.5 % of its capacity a year. Battery health adds this to the wear from cycling.',

    hint_kwp: 'Peak panel power in kWp, from the installation documents.',
    hint_inverter: 'Usually somewhat lower than the panel power.',
    hint_tilt: '0° is flat, 90° is vertical. A pitched roof is usually 30–45°.',
    hint_azimuth: '0° north, 90° east, 180° south, 270° west.',
    hint_cycle_life:
      'Full cycles after which the battery holds 80 % of its original capacity. The datasheet gives it, usually 3,000–8,000.',
    hint_soc:
      'A battery is not cycled between empty and full. Usable energy is capacity × (max − min), and some is lost charging and discharging. Both values are on the datasheet.',

    compass_north: 'north',
    compass_northeast: 'north-east',
    compass_east: 'east',
    compass_southeast: 'south-east',
    compass_south: 'south',
    compass_southwest: 'south-west',
    compass_west: 'west',
    compass_northwest: 'north-west',

    pv_create_title: 'New PV array',
    pv_edit_title: 'Edit PV array',
    pv_description: 'A site can have several arrays — one per roof orientation.',
    battery_create_title: 'New battery',
    battery_edit_title: 'Edit battery',
    battery_description: 'Capacity is in kWh, power limits are in kW.',
    heat_pump_create_title: 'New heat pump',
    heat_pump_edit_title: 'Edit heat pump',
    heat_pump_description:
      "An air-to-air heat pump, often sold as an air conditioner that can heat. The consumption forecast counts only the site's first pump, with the heat loss set in the House card on the Settings page.",
    water_heater_create_title: 'New water heater',
    water_heater_edit_title: 'Edit water heater',
    water_heater_description:
      "A hot water tank with a heat pump. Its water use follows from the number of occupants in the House card on the Settings page. The forecast counts only the site's first water heater. Do not also add it as an appliance, or the water heating counts twice.",

    edit: 'Edit',
    delete: 'Delete',
    delete_title: 'Delete device {{name}}?',
    delete_description:
      'Forecasts and state history computed for this device are deleted as well. This cannot be undone.',
    deleted: 'Device {{name}} has been deleted.',
    created: 'Device {{name}} has been created.',
    updated: 'Device {{name}} has been updated.',
    submit: 'Save',
    submitting: 'Saving…',
    cancel: 'Cancel',
  },

  optimization: {
    title: 'Battery schedule',
    description:
      'Positive means the battery supplies the house, negative means it is charging. Derived from spot prices and forecasts.',
    battery: 'Battery',
    saved_today: 'Saved today',
    savings: 'Estimated plan saving',
    baseline_cost: 'Cost without control',
    planned_cost: 'Cost with the plan',
    charging: 'Charging',
    discharging: 'Discharging',
    idle: 'Idle',
    state_of_charge: 'state of charge',
    unit_money: 'CZK',
  },

  battery_state: {
    title: 'Battery state',
    description: 'Most recently recorded state of charge of {{name}}.',
    state_of_charge: 'State of charge',
    stored_energy: 'Stored energy',
    setpoint: 'Now',
    meter_label: 'State of charge of battery {{name}}',
    measured_at: 'Recorded {{time}}',
    stale: 'Recorded {{time}}. The value may be out of date.',
    empty: 'No state of charge has been recorded for this battery yet.',
    health: 'Battery health',
    cycles: 'Full cycles',
    outlook: 'Until 80 % health',
    outlook_hint: 'at the pace of the last year',
  },

  forecasts: {
    title: 'Generation and consumption forecast',
    description: 'Quarter-hourly model for this site. These are predictions, not measurements.',
    generation: 'PV generation',
    consumption: 'Consumption',
    expected_generation: 'Expected generation',
    expected_consumption: 'Expected consumption',
    empty: 'No forecasts available for this site yet.',
    load_error: 'Forecasts could not be loaded.',
    refresh: 'Recompute forecasts',
    refreshed:
      'Forecasts recomputed: {{generation}} generation points, {{consumption}} consumption points.',
    refreshed_without_pv:
      'Consumption forecast recomputed. The site has no PV array, so there is no generation to compute.',
  },

  my_sites: {
    title: 'My Sites',
    empty_title: 'You have not been assigned to any site yet.',
    empty_description: 'Ask an administrator to add you to one.',
  },

  settings: {
    save: 'Save',
    saving: 'Saving…',
    details_title: 'General',
    details_description:
      'The coordinates pick the weather forecast the PV generation is computed from.',
    details_saved: 'Site {{name}} has been saved.',
    saving_mode_title: 'Saving mode',
    saving_mode_description:
      'How far the household is willing to cut its consumption. A stricter mode turns off appliances of lower priority.',
    saving_mode_saved: 'Saving mode set to {{mode}}. The consumption forecast has been recomputed.',
    saving_mode_note:
      'The system does not control appliances. The mode shows what the household would save if it did not use the ones turned off. Set appliance priorities on the Appliances page.',
    house_title: 'House',
    house_description:
      'The lights are on while someone is home and it is dark outside. When it gets dark is computed from the position of the sun at the site coordinates. Only the extreme saving mode turns lighting off.',
    house_saved: 'House settings have been saved. The consumption forecast has been recomputed.',
    lighting_power: 'Lighting power (W)',
    lighting_power_hint:
      'The total power of the lights that are usually on together in the evening.',
    heating_title: 'Heating by heat pump',
    heating_hint:
      'The heat loss comes from a calculation by a designer or heating engineer. Enter only the part of the house the pump heats. Zero leaves the pump out. Add the pump itself on the Devices page.',
    heat_loss: 'Heat loss (kW)',
    design_outdoor_temp: 'Design outdoor temperature (°C)',
    indoor_temp: 'Indoor temperature (°C)',
    fireplace_heating: 'Heating with the fireplace',
    fireplace_heating_hint:
      'For example while the heat pump is broken. While it is on, the consumption forecast leaves the pump out. Firewood is not counted in the costs.',
    occupants: 'Occupants',
    occupants_hint:
      'How many people live in the household. Sets the hot water use when the site has a heat pump water heater.',
    occupancy: 'When someone is home',
    occupancy_hint:
      'Hours when someone is home and awake, the same every day. A window may wrap past midnight, for example 22 to 1.',
  },

  saving_mode: {
    low: 'Normal',
    medium: 'Economical',
    high: 'Very economical',
    extreme: 'Extreme',
    hint_low: 'Every appliance runs, as without a saving mode.',
    hint_medium: 'Comfort appliances such as the television are turned off.',
    hint_high:
      'The washing machine and dishwasher go too. Only essential and important appliances run.',
    hint_extreme: 'Only essential appliances run, such as the fridge and router.',
    running: 'Runs: {{priorities}}',
  },

  savings: {
    history_title: 'Savings history',
    history_description:
      'What the battery and the saving mode saved in the quarter-hours that have passed. Simulated from forecasts for now, not measured.',
    month_total: 'Saved this month',
    daily_average: 'Daily average',
    best_day: 'Best day',
    since_start: 'Since the start',
    since: 'since {{date}}',
    previous_month: 'Previous month',
    next_month: 'Next month',
    empty: 'The battery has no recorded step in this month yet.',
    saved: 'Saving',
    by_battery: 'Saved by the battery',
    by_restriction: 'Saved by restriction',
    split: '{{battery}} by the battery, {{restriction}} by restriction',
    baseline_cost: 'Cost without battery',
    cost: 'Cost with battery',
    unplanned: 'Unplanned consumption',
    partial_day: 'Incomplete day: {{steps}} of {{total}} quarter-hours',
    partial_note:
      'Lighter bars are days the simulation did not record every quarter-hour of, so their saving is incomplete.',
  },

  nav: {
    dashboard: 'Dashboard',
    savings: 'Savings',
    devices: 'Devices',
    appliances: 'Appliances',
    settings: 'Settings',
    users: 'Users',
    sites: 'Sites',
    select_site: 'Select Site',
    manage_sites: 'Manage Sites',
    group_monitoring: 'Monitoring',
    group_configuration: 'Configuration',
    group_administration: 'Administration',
    logout: 'Logout',
    language: 'Language',
    theme: 'Theme',
  },

  theme: {
    light: 'Light',
    dark: 'Dark',
    system: 'System',
  },
} as const;
