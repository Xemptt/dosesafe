import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const run = (c) => { console.log("> " + c); execSync(c, { stdio: "inherit" }); };
const write = (f, c) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, c, "utf8"); console.log("Wrote " + f); };

run("npm i");
run("npm i @react-native-async-storage/async-storage react-native-gesture-handler react-native-safe-area-context react-native-screens");

write("app/_layout.tsx", `import "react-native-gesture-handler";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />
    </GestureHandlerRootView>
  );
}
`);

console.log("Done. Now run: npx expo start -c");
