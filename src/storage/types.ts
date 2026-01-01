export type ReminderTime = {
  id: string;
  hhmm: string; // "09:00"
};

export type Med = {
  id: string;
  name: string;
  notes?: string;
  lastTakenAt: string | null; // ISO string

  remindersEnabled: boolean;
  reminderDays: number[]; // 1-7 (Mon=1 ... Sun=7)
  reminderTimes: ReminderTime[];
  scheduledNotificationIds: string[];
};

export type HistoryItem = {
  id: string;
  medId: string;
  medName: string;
  takenAt: string; // ISO string
  action: "taken" | "undo";
};

export type Settings = {
  acceptedDisclaimer: boolean;
  quietHoursEnabled: boolean;
  quietStart: string; // "22:00"
  quietEnd: string;   // "07:00"
};

export type AppState = {
  meds: Med[];
  history: HistoryItem[];
  settings: Settings;
};
