import { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable, FlatList } from "react-native";
import { colors } from "../src/ui/theme";
import type { AppState } from "../src/storage/types";
import { loadState } from "../src/storage/store";

export default function InteractionsScreen() {
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    (async () => {
      const s = await loadState();
      setState(s);
      setLoading(false);
    })();
  }, []);

  const meds = useMemo(() => state?.meds ?? [], [state]);

  if (loading || !state) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Loading</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Educational information</Text>
        <Text style={styles.bannerText}>
          This screen provides general educational summaries only. It does not provide medical advice,
          diagnosis, or treatment. Always check packaging and consult a pharmacist/health professional.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Your list</Text>

      {meds.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.emptyTitle}>No items yet</Text>
          <Text style={styles.emptyText}>Add items on the Today screen first.</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={meds}
            keyExtractor={(m) => m.id}
            contentContainerStyle={{ paddingBottom: 12 }}
            renderItem={({ item }) => (
              <View style={styles.medChip}>
                <Text style={styles.medChipText}>{item.name}</Text>
              </View>
            )}
          />

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Interaction summary (placeholder for MVP)</Text>
            <Text style={styles.cardText}>
              For MVP, we are not checking real interaction databases. This avoids incorrect medical claims.
              Later, we can add curated sources and keep language strictly educational.
            </Text>

            <View style={styles.bullets}>
              <Text style={styles.bullet}> No commonly reported interactions found</Text>
              <Text style={styles.bullet}> Some combinations are commonly flagged for caution</Text>
              <Text style={styles.bullet}> Check packaging or ask a pharmacist</Text>
            </View>

            <Pressable style={styles.btn} onPress={() => {}}>
              <Text style={styles.btnText}>View example educational summary</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
  loading: { color: colors.text, textAlign: "center", marginTop: 80 },

  banner: {
    backgroundColor: colors.panel2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    marginTop: 10,
    marginBottom: 14,
  },
  bannerTitle: { color: colors.text, fontWeight: "900", marginBottom: 6 },
  bannerText: { color: colors.text2, fontSize: 12, lineHeight: 16 },

  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: "900", marginBottom: 10 },

  medChip: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginBottom: 10,
  },
  medChipText: { color: colors.text, fontWeight: "800" },

  card: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    marginTop: 10,
  },
  emptyTitle: { color: colors.text, fontWeight: "900", marginBottom: 6 },
  emptyText: { color: colors.text2 },

  cardTitle: { color: colors.text, fontWeight: "900", marginBottom: 8 },
  cardText: { color: colors.text2, lineHeight: 18 },

  bullets: { marginTop: 10, gap: 6 },
  bullet: { color: colors.text2 },

  btn: {
    marginTop: 14,
    backgroundColor: "#1f2937",
    borderWidth: 1,
    borderColor: colors.border2,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  btnText: { color: colors.text, fontWeight: "900" },
});
