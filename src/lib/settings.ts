import { cache } from "react";
import type { Locale } from "@/i18n/routing";
import { db } from "./db";

export const SETTING_KEYS = [
  "whatsapp",
  "phone",
  "email",
  "address",
  "hoursEn",
  "hoursMs",
  "hoursZh",
  "facebook",
  "instagram",
  "tiktok",
] as const;

export type SettingKey = (typeof SETTING_KEYS)[number];
export type SiteSettings = Record<SettingKey, string>;

// Shown until the admin saves real details on the Settings page.
const DEFAULTS: SiteSettings = {
  whatsapp: "60123456789",
  phone: "+60 12-345 6789",
  email: "hello@inzzili.com",
  address: "Lot 1, Jalan Contoh, 00000 Bandar Contoh, Malaysia",
  hoursEn: "Monday to Sunday, 10am to 9pm",
  hoursMs: "Isnin hingga Ahad, 10 pagi hingga 9 malam",
  hoursZh: "星期一至星期日，早上10点至晚上9点",
  facebook: "",
  instagram: "",
  tiktok: "",
};

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const rows = await db.setting.findMany();
  const settings = { ...DEFAULTS };
  for (const row of rows) {
    if ((SETTING_KEYS as readonly string[]).includes(row.key)) {
      settings[row.key as SettingKey] = row.value;
    }
  }
  return settings;
});

export function openingHours(settings: SiteSettings, locale: string) {
  const key = ({ en: "hoursEn", ms: "hoursMs", zh: "hoursZh" } as const)[locale as Locale] ?? "hoursEn";
  return settings[key] || settings.hoursEn;
}

export function mapLink(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export function mapEmbed(address: string) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
}
