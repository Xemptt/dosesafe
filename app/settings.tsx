import { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, Alert, TextInput } from "react-native";
import { colors } from "../src/ui/theme";
import type { AppState } from "../src/storage/types";
import { loadState, saveState, resetAllData } from "../src/storage/store";
import { ensureNotificationPermission } from "../src/notifications/notifications";

export default function SettingsScreen() {
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    (async () => {
      const s = await loadState();
      setState(s);
      setLoading(false);
    })();
  }, []);

  const persist = async (next: AppState) => {
    setState(next);
    await saveState(next);
  };

  const requestNotif = async () => {
    const res = await ensureNotificationPermission();
    Alert.alert(
      res.granted ? "Notifications enabled" : "Notifications not enabled",
      res.granted
        ? "Reminders can be scheduled."
        : "You can enable notifications later in iPhone Settings → Notifications."
    );
  };

  const toggleDisclaimerAccepted = async () => {
    if (!state) return;
    await persist({
      ...state,
      settings: { ...state.settings, acceptedDisclaimer: !state.settings.acceptedDisclaimer },
    });
  };

  const wipeAll = async () => {
    Alert.alert(
      "Reset app data?",
      "This clears your meds list and history on this device. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await resetAllData();
            const fresh = await loadState();
            setState(fresh);
          },
        },
      ]
    );
  };

  if (loading || !state) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Loading…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.note}>
        DoseSafe is an educational tracking tool. It does not provide medical advice.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Notifications</Text>
        <Text style={styles.cardText}>Needed for reminders.</Text>
        <Pressable style={styles.btn} onPress={requestNotif}>
          <Text style={styles.btnText}>Enable notifications</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quiet hours (optional)</Text>
        <Text style={styles.cardText}>
          If enabled, reminders won’t be scheduled during this time range.
        </Text>

        <View style={styles.row}>
          <Pressable
            style={[styles.toggle, state.settings.quietHoursEnabled && styles.toggleOn]}
            onPress={() =>
              persist({
                ...state,
                settings: { ...state.settings, quietHoursEnabled: !state.settings.quietHoursEnabled },
              })
            }
          >
            <Text style={styles.toggleText}>{state.settings.quietHoursEnabled ? "On" : "Off"}</Text>
          </Pressable>
          <View style={{ flex: 1 }} />
        </View>

        <View style={styles.rowInputs}>
          <View style={styles.inputWrap}>
            <Text style={styles.inputLabel}>Start (HH:MM)</Text>
            <TextInput
              value={state.settings.quietStart}
              onChangeText={(v) => persist({ ...state, settings: { ...state.settings, quietStart: v } })}
              placeholder="22:00"
              placeholderTextColor={colors.muted2}
              style={styles.input}
            />
          </View>

          <View style={styles.inputWrap}>
            <Text style={styles.inputLabel}>End (HH:MM)</Text>
            <TextInput
              value={state.settings.quietEnd}
              onChangeText={(v) => persist({ ...state, settings: { ...state.settings, quietEnd: v } })}
              placeholder="07:00"
              placeholderTextColor={colors.muted2}
              style={styles.input}
            />
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Disclaimer</Text>
        <Text style={styles.cardText}>Accepted: {state.settings.acceptedDisclaimer ? "Yes" : "No"}</Text>
        <Pressable style={styles.btn} onPress={toggleDisclaimerAccepted}>
          <Text style={styles.btnText}>
            {state.settings.acceptedDisclaimer ? "Mark as not accepted" : "Mark as accepted"}
          </Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Data</Text>
        <Text style={styles.cardText}>Everything is stored locally on your device.</Text>
        <Pressable style={[styles.btn, styles.dangerBtn]} onPress={wipeAll}>
          <Text style={styles.btnText}>Reset all app data</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
  loading: { color: colors.text, textAlign: "center", marginTop: 80 },
  note: { color: colors.muted, fontSize: 12, lineHeight: 16, marginTop: 10, marginBottom: 14 },

  card: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 16, marginTop: 12 },
  cardTitle: { color: colors.text, fontWeight: "900", marginBottom: 8, fontSize: 16 },
  cardText: { color: colors.text2, lineHeight: 18 },

  btn: { marginTop: 14, backgroundColor: "#1f2937", borderWidth: 1, borderColor: colors.border2, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, alignItems: "center" },
  dangerBtn: { backgroundColor: "#7f1d1d", borderColor: "#7f1d1d" },
  btnText: { color: colors.text, fontWeight: "900" },

  row: { flexDirection: "row", alignItems: "center", marginTop: 10 },
  toggle: { backgroundColor: colors.panel2, borderWidth: 1, borderColor: colors.border, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12 },
  toggleOn: { borderColor: colors.border2 },
  toggleText: { color: colors.text, fontWeight: "900" },

  rowInputs: { flexDirection: "row", gap: 10, marginTop: 12 },
  inputWrap: { flex: 1 },
  inputLabel: { color: colors.muted, fontSize: 12, marginBottom: 6 },
  input: { backgroundColor: colors.panel2, borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, color: colors.text },
});
