import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useAuth } from "../../src/presentation/hooks/useAuth";
import { router } from "expo-router";

export default function HomeScreen() {
  const { usuario, cerrarSesion } = useAuth();

  const handleCerrarSesion = async () => {
    await cerrarSesion();
    router.replace("/auth/login");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bienvenido a TrainerApp</Text>
      
      {usuario && (
        <View style={styles.userInfo}>
          <Text style={styles.userText}>Hola, {usuario.nombre || usuario.email}</Text>
          <Text style={styles.roleText}>
            Eres: {usuario.rol === "entrenador" ? "🏋️ Entrenador" : "👤 Usuario"}
          </Text>
        </View>
      )}

      <View style={styles.actions}>
        {usuario?.rol === "entrenador" && (
          <TouchableOpacity 
            style={styles.button}
            onPress={() => router.push("/rutinas")}
          >
            <Text style={styles.buttonText}>Gestionar Rutinas</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity 
          style={styles.button}
          onPress={() => router.push("/asignaciones")}
        >
          <Text style={styles.buttonText}>Ver Mis Planes</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.logoutButton]}
          onPress={handleCerrarSesion}
        >
          <Text style={styles.buttonText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
  },
  userInfo: {
    backgroundColor: "#f0f0f0",
    padding: 15,
    borderRadius: 10,
    marginBottom: 30,
  },
  userText: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 5,
  },
  roleText: {
    fontSize: 16,
    color: "#666",
  },
  actions: {
    gap: 15,
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  logoutButton: {
    backgroundColor: "#FF3B30",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});