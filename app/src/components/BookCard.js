import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { GREEN } from "../config";

export default function BookCard({ livro, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <Text style={styles.icon}>📚</Text>
      <View style={styles.info}>
        <Text style={styles.title}>{livro.titulo}</Text>
        <Text style={styles.author}>{livro.autor}</Text>
        <View style={styles.row}>
          <Text style={styles.rating}>⭐ {Number(livro.nota).toFixed(1)}</Text>
          <Text style={[styles.status, { color: livro.disponivel ? GREEN : "#C0392B" }]}>
            ● {livro.disponivel ? "Disponível" : "Emprestado"}
          </Text>
        </View>
      </View>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E1E1E1",
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
    backgroundColor: "#FFFFFF",
  },
  icon: { fontSize: 38, marginRight: 14 },
  info: { flex: 1 },
  title: { fontSize: 17, fontWeight: "900", color: "#111111" },
  author: { fontSize: 14, color: "#666666", marginTop: 4 },
  row: { flexDirection: "row", marginTop: 8, alignItems: "center" },
  rating: { fontSize: 14, color: GREEN, fontWeight: "900", marginRight: 16 },
  status: { fontSize: 14, fontWeight: "600" },
  arrow: { fontSize: 36, color: GREEN, marginLeft: 8 },
});
