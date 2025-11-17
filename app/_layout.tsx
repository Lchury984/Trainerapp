import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { useAuth } from "../src/presentation/hooks/useAuth";
import { ActivityIndicator, View, Text } from "react-native";


export default function RootLayout() {
  const { usuario, cargando } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (cargando) return;

    const enGrupoAuth = segments[0] === "auth";
    const enGrupoTabs = segments[0] === "(tabs)";

    if (!usuario && !enGrupoAuth) {
      // No autenticado y no está en auth → redirigir a login
      router.replace("/auth/login");
    } else if (usuario && enGrupoAuth) {
      // Autenticado y está en auth → redirigir a tabs
      router.replace("/(tabs)");
    }
  }, [usuario, cargando, segments]);

  if (cargando) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
        <Text>Cargando...</Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="auth" options={{ headerShown: false }} />
    </Stack>
  );
}