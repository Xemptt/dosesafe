import { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, FlatList, Pressable, Alert } from "react-native";
import { colors } from "../src/ui/theme";
import type { AppState, HistoryItem } from "../src/storage/types";
import { loadState, saveState } from "../src/storage/store";

function formatWhen(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString();
}

export default function HistoryScreen() {
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    (async () => {
      const s = await loadState();
      setState(s);
      setLoading(false);
    })();
  }, []);

  const items = useMemo(() => state?.history ?? [], [state]);

  const clearHistory = async () => {
    if (!state) return;
    Alert.alert("Clear history?", "This removes your local log. This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: async () => {
          const next = { ...state, history: [] };
          setState(next);
          await saveState(next);
        },
      },
    ]);
  };

  if (loading || !state) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Loading</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.note}>
        This is a local log of taps marked Taken. Educational tracking only  not medical advice.
      </Text>

      <View style={styles.row}>
        <Text style={styles.title}>Recent</Text>
        <Pressable style={styles.clearBtn} onPress={clearHistory}>
          <Text style={styles.clearText}>Clear</Text>
        </Pressable>
      </View>

      {items.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.emptyTitle}>No history yet</Text>
          <Text style={styles.emptyText}>Mark something as taken on the Today screen.</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }: { item: HistoryItem }) => (
            <View style={styles.item}>
              <Text style={styles.itemTitle}>{item.medName}</Text>
              <Text style={styles.itemSub}>{formatWhen(item.takenAt)}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
  loading: { color: colors.text, textAlign: "center", marginTop: 80 },

  note: { color: colors.muted, fontSize: 12, lineHeight: 16, marginTop: 10, marginBottom: 14 },

  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { color: colors.text, fontSize: 18, fontWeight: "900" },

  clearBtn: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  clearText: { color: colors.text, fontWeight: "900", fontSize: 12 },

  card: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
  },
  emptyTitle: { color: colors.text, fontWeight: "900", marginBottom: 6 },
  emptyText: { color: colors.text2 },

  item: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    marginTop: 12,
  },
  itemTitle: { color: "#f9fafb", fontWeight: "900", fontSize: 16 },
  itemSub: { color: colors.text2, marginTop: 6 },
});
