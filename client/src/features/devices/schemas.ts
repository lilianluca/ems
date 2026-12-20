import { z } from 'zod';

import { pragueDayKey } from '@/lib/datetime';
import { vk } from '@/lib/i18n/keys';

// `YYYY-MM-DD`, as a date input gives it and the API takes it. Compared as
// strings, which order the same way as the dates they spell.
const commissionedOnSchema = z.iso
  .date(vk('validation.date_invalid'))
  .refine((value) => value <= pragueDayKey(Date.now()), vk('validation.commissioned_in_future'));

// No `z.coerce`: an empty numeric input coerces to 0, which passes most of these
// bounds and would quietly store a wrong parameter. The forms convert instead.
export const pvDeviceSchema = z.object({
  name: z.string().trim().min(1, vk('validation.device_name_required')).max(255),
  installedPowerKwp: z
    .number(vk('validation.power_positive'))
    .positive(vk('validation.power_positive')),
  inverterPowerKw: z
    .number(vk('validation.power_positive'))
    .positive(vk('validation.power_positive')),
  tiltDegrees: z
    .number(vk('validation.tilt_invalid'))
    .min(0, vk('validation.tilt_invalid'))
    .max(90, vk('validation.tilt_invalid')),
  azimuthDegrees: z
    .number(vk('validation.azimuth_invalid'))
    .min(0, vk('validation.azimuth_invalid'))
    .lt(360, vk('validation.azimuth_invalid')),
  commissionedOn: commissionedOnSchema,
});

export type PVDeviceFormValues = z.infer<typeof pvDeviceSchema>;

export const batteryDeviceSchema = z
  .object({
    name: z.string().trim().min(1, vk('validation.device_name_required')).max(255),
    capacityKwh: z
      .number(vk('validation.power_positive'))
      .positive(vk('validation.power_positive')),
    maxChargePowerKw: z
      .number(vk('validation.power_positive'))
      .positive(vk('validation.power_positive')),
    maxDischargePowerKw: z
      .number(vk('validation.power_positive'))
      .positive(vk('validation.power_positive')),
    // Percentages in the form, fractions on the wire — the API computes with
    // fractions, but nobody reads a battery datasheet in decimals.
    minStateOfChargePercent: z
      .number(vk('validation.percent_invalid'))
      .min(0, vk('validation.percent_invalid'))
      .lt(100, vk('validation.percent_invalid')),
    maxStateOfChargePercent: z
      .number(vk('validation.percent_invalid'))
      .gt(0, vk('validation.percent_invalid'))
      .max(100, vk('validation.percent_invalid')),
    roundTripEfficiencyPercent: z
      .number(vk('validation.percent_invalid'))
      .gt(0, vk('validation.percent_invalid'))
      .max(100, vk('validation.percent_invalid')),
    cycleLife: z
      .number(vk('validation.cycle_life_invalid'))
      .int(vk('validation.cycle_life_invalid'))
      .positive(vk('validation.cycle_life_invalid')),
    commissionedOn: commissionedOnSchema,
  })
  .refine((values) => values.minStateOfChargePercent < values.maxStateOfChargePercent, {
    message: vk('validation.state_of_charge_range'),
    path: ['maxStateOfChargePercent'],
  });

export type BatteryDeviceFormValues = z.infer<typeof batteryDeviceSchema>;

const copSchema = z.number(vk('validation.cop_invalid')).positive(vk('validation.cop_invalid'));

export const heatPumpDeviceSchema = z.object({
  name: z.string().trim().min(1, vk('validation.device_name_required')).max(255),
  copAtMinus7C: copSchema,
  copAt2C: copSchema,
  copAt7C: copSchema,
  copAt12C: copSchema,
  maxHeatPowerKw: z
    .number(vk('validation.power_positive'))
    .positive(vk('validation.power_positive')),
});

export type HeatPumpDeviceFormValues = z.infer<typeof heatPumpDeviceSchema>;

export const waterHeaterDeviceSchema = z.object({
  name: z.string().trim().min(1, vk('validation.device_name_required')).max(255),
  cop: copSchema,
  heatPowerKw: z.number(vk('validation.power_positive')).positive(vk('validation.power_positive')),
  inHeatedSpace: z.boolean(),
});

export type WaterHeaterDeviceFormValues = z.infer<typeof waterHeaterDeviceSchema>;
