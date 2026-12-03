import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { listarCategorias, listarLivros } from "../api/livrosApi";
import BookCard from "../components/BookCard";
import { Carregando, ErroComTentarNovamente } from "../components/Estados";
import { DARK_GREEN, GREEN } from "../config";

export default function ListaScreen({ onAbrir, onNovo }) {
  const [livros, setLivros] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    setErro("");
    try {
      const [lista, cats] = await Promise.all([
        listarLivros({ busca: busca.trim(), categoria }),
        listarCategorias(),
      ]);
      setLivros(lista);
      setCategorias(cats);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [busca, categoria]);

  // Recarrega quando o filtro muda (com pequena espera enquanto o usuário digita).
  useEffect(() => {
    const t = setTimeout(carregar, 300);
    return () => clearTimeout(t);
  }, [carregar]);

  const cabecalho = (
    <View>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>IFMA</Text>
          <Text style={styles.title}>Biblioteca IFMA</Text>
          <Text style={styles.subtitle}>Seu conhecimento começa aqui</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={onNovo}>
          <Text style={styles.addText}>＋</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Pesquisar livros ou autores..."
          placeholderTextColor="#888888"
          value={busca}
          onChangeText={setBusca}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        {["", ...categorias].map((c) => (
          <TouchableOpacity key={c || "todos"} onPress={() => setCategoria(c)}>
            <Text style={[styles.category, categoria === c && styles.categoryActive]}>
              {c || "Todos"}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <FlatList
      data={erro ? [] : livros}
      keyExtractor={(l) => String(l.id)}
      renderItem={({ item }) => <BookCard livro={item} onPress={() => onAbrir(item.id)} />}
      ListHeaderComponent={cabecalho}
      ListEmptyComponent={
        carregando ? (
          <Carregando />
        ) : erro ? (
          <ErroComTentarNovamente mensagem={erro} onTentar={carregar} />
        ) : (
          <Text style={styles.empty}>Nenhum livro encontrado.</Text>
        )
      }
      refreshControl={
        <RefreshControl
          refreshing={atualizando}
          onRefresh={() => {
            setAtualizando(true);
            carregar();
          }}
          colors={[GREEN]}
        />
      }
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 40 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  logo: { fontSize: 22, fontWeight: "900", color: DARK_GREEN, marginBottom: 8 },
  title: { fontSize: 30, fontWeight: "900", color: GREEN },
  subtitle: { fontSize: 15, color: "#666666", marginTop: 3 },
  addButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },
  addText: { color: "#FFFFFF", fontSize: 26, lineHeight: 30 },
  searchBox: {
    height: 54,
    borderWidth: 1.5,
    borderColor: GREEN,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    marginBottom: 18,
  },
  searchIcon: { fontSize: 20, marginRight: 10 },
  searchInput: { flex: 1, fontSize: 16, color: "#111111" },
  chips: { marginBottom: 18 },
  category: {
    backgroundColor: "#EFEFEF",
    color: "#555555",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 22,
    fontSize: 15,
    fontWeight: "600",
    marginRight: 10,
    overflow: "hidden",
  },
  categoryActive: { backgroundColor: GREEN, color: "#FFFFFF" },
  empty: { textAlign: "center", color: "#777777", marginTop: 30, fontSize: 16 },
});
