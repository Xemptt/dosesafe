import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#0b1220" },
          headerTintColor: "#e5e7eb",
          contentStyle: { backgroundColor: "#0f172a" },
          headerTitleStyle: { fontWeight: "800" },
          headerBackTitleVisible: false,
        }}
      >
        <Stack.Screen name="index" options={{ title: "DoseSafe" }} />
        <Stack.Screen name="history" options={{ title: "History" }} />
        <Stack.Screen name="interactions" options={{ title: "Info" }} />
        <Stack.Screen name="settings" options={{ title: "Settings" }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
