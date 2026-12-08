import { formatDate } from '@angular/common';

export const DEFAULT_TIME_ZONE = 'Asia/Tbilisi';

type Moment = Date | string | number;

const offsetFormats = new Map<string, Intl.DateTimeFormat>();

export function formatInZone(moment: Moment, pattern: string, timeZone: string): string {
  return formatDate(moment, pattern, 'en-US', zoneOffset(moment, timeZone));
}

export function hhmm(moment: Moment, timeZone: string): string {
  return formatInZone(moment, 'HH:mm', timeZone);
}

export function zonedDate(moment: Moment, timeZone: string): string {
  return formatInZone(moment, 'yyyy-MM-dd', timeZone);
}

export function today(timeZone: string): string {
  return zonedDate(Date.now(), timeZone);
}

export function dayStart(date: string, timeZone: string): string {
  const midnight = Date.parse(`${date}T00:00:00Z`);
  const guess = midnight - offsetMinutes(midnight, timeZone) * 60_000;
  return new Date(midnight - offsetMinutes(guess, timeZone) * 60_000).toISOString();
}

export function addDays(date: string, days: number): string {
  const moment = new Date(`${date}T00:00:00Z`);
  moment.setUTCDate(moment.getUTCDate() + days);
  return moment.toISOString().slice(0, 10);
}

export function addMinutes(moment: string, minutes: number): string {
  return new Date(Date.parse(moment) + minutes * 60_000).toISOString();
}

export function toUtcIso(moment: string): string {
  return new Date(moment).toISOString().replace('.000Z', 'Z');
}

export function timeZones(): string[] {
  return Intl.supportedValuesOf('timeZone');
}

function zoneOffset(moment: Moment, timeZone: string): string {
  const minutes = offsetMinutes(new Date(moment).getTime(), timeZone);
  const abs = Math.abs(minutes);
  return `${minutes < 0 ? '-' : '+'}${pad(Math.floor(abs / 60))}${pad(abs % 60)}`;
}

function offsetMinutes(moment: number, timeZone: string): number {
  const name = offsetFormat(timeZone)
    .formatToParts(moment)
    .find((part) => part.type === 'timeZoneName')?.value;
  const match = /GMT([+-])(\d{2}):(\d{2})/.exec(name ?? '');
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === '-' ? -minutes : minutes;
}

function offsetFormat(timeZone: string): Intl.DateTimeFormat {
  let format = offsetFormats.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' });
    offsetFormats.set(timeZone, format);
  }
  return format;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}
