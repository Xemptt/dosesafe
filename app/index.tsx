import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { Swipeable, RectButton } from "react-native-gesture-handler";
import { router } from "expo-router";

import { colors } from "../src/ui/theme";
import type { AppState, Med } from "../src/storage/types";
import {
  loadState,
  saveState,
  createMed,
  createHistoryItem,
  formatLastTaken,
} from "../src/storage/store";

export default function TodayScreen() {
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<AppState | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [newMedName, setNewMedName] = useState("");

  const [showEdit, setShowEdit] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const meds = state?.meds ?? [];

  const sortedMeds = useMemo(() => {
    return [...meds].sort((a, b) => {
      const ta = a.lastTakenAt ? new Date(a.lastTakenAt).getTime() : 0;
      const tb = b.lastTakenAt ? new Date(b.lastTakenAt).getTime() : 0;
      if (tb !== ta) return tb - ta;
      return a.name.localeCompare(b.name);
    });
  }, [meds]);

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

  const addMed = async () => {
    const name = newMedName.trim();
    if (!name || !state) return;

    const med = createMed(name);
    await persist({ ...state, meds: [med, ...state.meds] });

    setNewMedName("");
    setShowAdd(false);
  };

  const openEdit = (med: Med) => {
    setEditId(med.id);
    setEditName(med.name);
    setShowEdit(true);
  };

  const saveEdit = async () => {
    const name = editName.trim();
    if (!state || !editId || !name) return;

    const nextMeds = state.meds.map((m) =>
      m.id === editId ? { ...m, name } : m
    );
    await persist({ ...state, meds: nextMeds });

    setShowEdit(false);
    setEditId(null);
    setEditName("");
  };

  const markTaken = async (id: string) => {
    if (!state) return;

    const nowIso = new Date().toISOString();
    const med = state.meds.find((m) => m.id === id);
    if (!med) return;

    const nextMeds = state.meds.map((m) =>
      m.id === id ? { ...m, lastTakenAt: nowIso } : m
    );

    const nextHistory = [createHistoryItem(med, nowIso), ...state.history].slice(
      0,
      300
    );

    await persist({ ...state, meds: nextMeds, history: nextHistory });
  };

  const removeMed = (id: string) => {
    if (!state) return;
    const med = state.meds.find((m) => m.id === id);

    Alert.alert("Delete item?", `Delete "${med?.name ?? "this item"}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const nextMeds = state.meds.filter((m) => m.id !== id);
          await persist({ ...state, meds: nextMeds });
        },
      },
    ]);
  };

  const navHistory = () => router.push("/history");
  const navInfo = () => router.push("/interactions");
  const navSettings = () => router.push("/settings");

  if (loading || !state) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Loading</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>DoseSafe</Text>
        <Text style={styles.subtitle}>
          Educational tracking only  not medical advice. Always follow packaging
          and consult a professional if unsure.
        </Text>

        <View style={styles.navRow}>
          <Pressable style={styles.navBtn} onPress={navHistory}>
            <Text style={styles.navBtnText}>History</Text>
          </Pressable>
          <Pressable style={styles.navBtn} onPress={navInfo}>
            <Text style={styles.navBtnText}>Info</Text>
          </Pressable>
          <Pressable style={styles.navBtn} onPress={navSettings}>
            <Text style={styles.navBtnText}>Settings</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Today</Text>
        <Pressable style={styles.addBtn} onPress={() => setShowAdd(true)}>
          <Text style={styles.addBtnText}>＋ Add</Text>
        </Pressable>
      </View>

      {sortedMeds.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No items yet</Text>
          <Text style={styles.emptyText}>Tap Add to create one.</Text>
        </View>
      ) : (
        <FlatList
          data={sortedMeds}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          renderItem={({ item }) => {
            const isTaken = !!item.lastTakenAt;

            const renderRightActions = () => (
              <View style={styles.swipeActions}>
                <RectButton
                  style={[styles.swipeBtn, styles.swipeEdit]}
                  onPress={() => openEdit(item)}
                >
                  <Text style={styles.swipeBtnText}>Edit</Text>
                </RectButton>

                <RectButton
                  style={[styles.swipeBtn, styles.swipeDelete]}
                  onPress={() => removeMed(item.id)}
                >
                  <Text style={styles.swipeBtnText}>Delete</Text>
                </RectButton>
              </View>
            );

            return (
              <Swipeable
                renderRightActions={renderRightActions}
                overshootRight={false}
              >
                <View style={styles.card}>
                  <Text style={styles.medName}>{item.name}</Text>
                  <Text style={styles.meta}>
                    {formatLastTaken(item.lastTakenAt)}
                  </Text>

                  <Pressable
                    style={[
                      styles.takenBtn,
                      isTaken ? styles.takenOn : styles.takenOff,
                    ]}
                    onPress={() => markTaken(item.id)}
                  >
                    <Text
                      style={[
                        styles.takenBtnText,
                        isTaken ? styles.takenOnText : styles.takenOffText,
                      ]}
                    >
                       Taken
                    </Text>
                  </Pressable>

                  <Text style={styles.hint}>Swipe left for Edit / Delete</Text>
                </View>
              </Swipeable>
            );
          }}
        />
      )}

      <Modal visible={showAdd} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add medication / supplement</Text>

            <TextInput
              value={newMedName}
              onChangeText={setNewMedName}
              placeholder="e.g. Paracetamol, Vitamin D"
              placeholderTextColor={colors.muted2}
              style={styles.input}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={addMed}
            />

            <Text style={styles.modalHint}>
              Name only  no dosing advice. Reminders are set by you.
            </Text>

            <View style={styles.modalRow}>
              <Pressable
                style={[styles.modalBtn, styles.modalBtnGhost]}
                onPress={() => {
                  setShowAdd(false);
                  setNewMedName("");
                }}
              >
                <Text style={styles.modalBtnText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.modalBtn,
                  styles.modalBtnPrimary,
                  !newMedName.trim() && { opacity: 0.5 },
                ]}
                onPress={addMed}
                disabled={!newMedName.trim()}
              >
                <Text style={[styles.modalBtnText, styles.modalBtnTextPrimary]}>
                  Add
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showEdit} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit name</Text>

            <TextInput
              value={editName}
              onChangeText={setEditName}
              placeholder="Medication / supplement name"
              placeholderTextColor={colors.muted2}
              style={styles.input}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={saveEdit}
            />

            <View style={styles.modalRow}>
              <Pressable
                style={[styles.modalBtn, styles.modalBtnGhost]}
                onPress={() => {
                  setShowEdit(false);
                  setEditId(null);
                  setEditName("");
                }}
              >
                <Text style={styles.modalBtnText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.modalBtn,
                  styles.modalBtnPrimary,
                  !editName.trim() && { opacity: 0.5 },
                ]}
                onPress={saveEdit}
                disabled={!editName.trim()}
              >
                <Text style={[styles.modalBtnText, styles.modalBtnTextPrimary]}>
                  Save
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 20 },
  loading: { color: colors.text, textAlign: "center", marginTop: 80 },

  header: { marginTop: 40, marginBottom: 12 },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "900",
    textAlign: "center",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
    marginTop: 8,
  },

  navRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    marginTop: 12,
  },
  navBtn: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  navBtnText: { color: colors.text, fontSize: 12, fontWeight: "800" },

  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: "800" },
  addBtn: {
    backgroundColor: "#1f2937",
    borderWidth: 1,
    borderColor: colors.border2,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: { color: colors.text, fontWeight: "800" },

  card: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
  },
  medName: { color: "#f9fafb", fontSize: 18, fontWeight: "800" },
  meta: { color: colors.text2, marginTop: 6, marginBottom: 10 },

  takenBtn: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  takenBtnText: { fontSize: 14, fontWeight: "900" },
  takenOff: { backgroundColor: colors.panel2, borderColor: colors.border },
  takenOffText: { color: colors.text2 },
  takenOn: { backgroundColor: colors.green, borderColor: "#16a34a" },
  takenOnText: { color: colors.greenText },

  hint: { color: colors.muted2, fontSize: 11, marginTop: 10 },

  emptyCard: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
  },
  emptyTitle: { color: colors.text, fontWeight: "900", marginBottom: 6 },
  emptyText: { color: colors.text2 },

  swipeActions: { flexDirection: "row", height: "100%" },
  swipeBtn: { width: 92, justifyContent: "center", alignItems: "center" },
  swipeEdit: { backgroundColor: "#334155" },
  swipeDelete: { backgroundColor: colors.danger },
  swipeBtnText: { color: colors.text, fontWeight: "900" },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: 18,
  },
  modalCard: {
    backgroundColor: colors.panel2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 10,
  },
  input: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
  },
  modalHint: { color: colors.muted, fontSize: 12, marginTop: 10, lineHeight: 16 },
  modalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 14,
  },
  modalBtn: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12 },
  modalBtnGhost: { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border },
  modalBtnPrimary: { backgroundColor: colors.green },
  modalBtnText: { color: colors.text, fontWeight: "900" },
  modalBtnTextPrimary: { color: colors.greenText },
});
