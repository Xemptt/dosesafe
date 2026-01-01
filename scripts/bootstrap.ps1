Write-Host "Bootstrap starting..." -ForegroundColor Cyan
npm i
npm i @react-native-async-storage/async-storage react-native-gesture-handler react-native-safe-area-context react-native-screens
mkdir -Force src\ui,src\storage,src\medinfo | Out-Null

@"
import "react-native-gesture-handler";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Stack } from "expo-router";
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />
    </GestureHandlerRootView>
  );
}
"@ | Set-Content -Encoding UTF8 app\_layout.tsx

Write-Host "Done. Now run: npx expo start -c" -ForegroundColor Green
