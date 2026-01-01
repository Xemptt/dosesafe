import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import type { AppState, Med } from "../storage/types";
import { parseHHMM } from "../storage/store";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermission(): Promise<{
  granted: boolean;
  status: Notifications.PermissionStatus;
}> {
  if (!Device.isDevice) {
    return { granted: true, status: "granted" as Notifications.PermissionStatus };
  }

  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return { granted: true, status: existing.status };

  const req = await Notifications.requestPermissionsAsync();
  return { granted: req.granted, status: req.status };
}

function isWithinQuietHours(hhmm: string, start: string, end: string): boolean {
  const t = parseHHMM(hhmm);
  const s = parseHHMM(start);
  const e = parseHHMM(end);
  if (!t || !s || !e) return false;

  const toMin = (x: { hour: number; minute: number }) => x.hour * 60 + x.minute;
  const tm = toMin(t), sm = toMin(s), em = toMin(e);

  if (sm < em) return tm >= sm && tm < em;
  return tm >= sm || tm < em;
}

export async function cancelMedNotifications(med: Med): Promise<void> {
  for (const id of med.scheduledNotificationIds ?? []) {
    try { await Notifications.cancelScheduledNotificationAsync(id); } catch {}
  }
}

export async function rescheduleMedNotifications(state: AppState, med: Med): Promise<{ scheduledIds: string[] }> {
  await cancelMedNotifications(med);

  if (!med.remindersEnabled) return { scheduledIds: [] };
  if (!med.reminderTimes.length) return { scheduledIds: [] };
  if (!med.reminderDays.length) return { scheduledIds: [] };

  const quietOn = state.settings.quietHoursEnabled;
  const scheduledIds: string[] = [];

  for (const day of med.reminderDays) {
    for (const t of med.reminderTimes) {
      const parsed = parseHHMM(t.hhmm);
      if (!parsed) continue;

      if (quietOn && isWithinQuietHours(t.hhmm, state.settings.quietStart, state.settings.quietEnd)) {
        continue;
      }

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "DoseSafe reminder",
          body: `${med.name}`,
          data: { medId: med.id, type: "reminder" },
        },
        trigger: { weekday: day, hour: parsed.hour, minute: parsed.minute, repeats: true },
      });

      scheduledIds.push(id);
    }
  }

  return { scheduledIds };
}
