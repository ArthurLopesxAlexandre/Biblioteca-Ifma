import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { GREEN } from "../config";

export function Carregando({ texto = "Carregando..." }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={GREEN} />
      <Text style={styles.text}>{texto}</Text>
    </View>
  );
}

export function ErroComTentarNovamente({ mensagem, onTentar }) {
  return (
    <View style={styles.center}>
      <Text style={styles.erroIcon}>⚠️</Text>
      <Text style={styles.text}>{mensagem}</Text>
      <TouchableOpacity style={styles.button} onPress={onTentar}>
        <Text style={styles.buttonText}>Tentar novamente</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center", padding: 30 },
  text: { marginTop: 12, fontSize: 15, color: "#555555", textAlign: "center" },
  erroIcon: { fontSize: 40 },
  button: {
    marginTop: 16,
    backgroundColor: GREEN,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 12,
  },
  buttonText: { color: "#FFFFFF", fontWeight: "800", fontSize: 15 },
});
