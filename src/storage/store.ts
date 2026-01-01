import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AppState, HistoryItem, Med, ReminderTime, Settings } from "./types";

const STORAGE_KEY = "DOSESAFE_STATE_V2";

function uid() {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function defaultSettings(): Settings {
  return {
    acceptedDisclaimer: false,
    quietHoursEnabled: false,
    quietStart: "22:00",
    quietEnd: "07:00",
  };
}

function defaultState(): AppState {
  return {
    meds: [createMed("Example Medication")],
    history: [],
    settings: defaultSettings(),
  };
}

export async function loadState(): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;

    return {
      meds: Array.isArray(parsed.meds) ? (parsed.meds as Med[]).map(coerceMed) : defaultState().meds,
      history: Array.isArray(parsed.history) ? (parsed.history as HistoryItem[]) : [],
      settings: parsed.settings ? coerceSettings(parsed.settings as Settings) : defaultSettings(),
    };
  } catch {
    return defaultState();
  }
}

export async function saveState(state: AppState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export async function resetAllData(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

function coerceSettings(s: Settings): Settings {
  return {
    acceptedDisclaimer: !!s.acceptedDisclaimer,
    quietHoursEnabled: !!s.quietHoursEnabled,
    quietStart: s.quietStart || "22:00",
    quietEnd: s.quietEnd || "07:00",
  };
}

function coerceMed(m: Med): Med {
  return {
    id: m.id,
    name: m.name,
    notes: m.notes ?? "",
    lastTakenAt: m.lastTakenAt ?? null,

    remindersEnabled: !!m.remindersEnabled,
    reminderDays: Array.isArray(m.reminderDays) && m.reminderDays.length ? m.reminderDays : [1,2,3,4,5,6,7],
    reminderTimes: Array.isArray(m.reminderTimes) ? m.reminderTimes : [],
    scheduledNotificationIds: Array.isArray(m.scheduledNotificationIds) ? m.scheduledNotificationIds : [],
  };
}

export function createMed(name: string): Med {
  return {
    id: uid(),
    name: name.trim(),
    notes: "",
    lastTakenAt: null,
    remindersEnabled: false,
    reminderDays: [1,2,3,4,5,6,7],
    reminderTimes: [],
    scheduledNotificationIds: [],
  };
}

export function createReminderTime(hhmm: string): ReminderTime {
  return { id: uid(), hhmm };
}

export function createHistoryItem(med: Med, takenAtIso: string, action: "taken" | "undo"): HistoryItem {
  return {
    id: uid(),
    medId: med.id,
    medName: med.name,
    takenAt: takenAtIso,
    action,
  };
}

export function formatLastTaken(iso: string | null): string {
  if (!iso) return "Not marked today";
  const d = new Date(iso);
  return `Last taken: ${d.toLocaleString()}`;
}

export function parseHHMM(hhmm: string): { hour: number; minute: number } | null {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!m) return null;
  return { hour: Number(m[1]), minute: Number(m[2]) };
}
