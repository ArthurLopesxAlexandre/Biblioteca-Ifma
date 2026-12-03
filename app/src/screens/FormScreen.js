import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { atualizarLivro, criarLivro } from "../api/livrosApi";
import { GREEN } from "../config";

// Serve para cadastrar (POST) quando "livro" é null e para editar (PUT) quando recebe um livro.
export default function FormScreen({ livro, onCancelar, onSalvo }) {
  const editando = !!livro;
  const [titulo, setTitulo] = useState(livro?.titulo ?? "");
  const [autor, setAutor] = useState(livro?.autor ?? "");
  const [ano, setAno] = useState(livro ? String(livro.ano) : "");
  const [categoria, setCategoria] = useState(livro?.categoria ?? "");
  const [nota, setNota] = useState(livro ? String(livro.nota) : "0");
  const [disponivel, setDisponivel] = useState(livro?.disponivel ?? true);
  const [salvando, setSalvando] = useState(false);

  function validar() {
    if (!titulo.trim()) return "Informe o título.";
    if (!autor.trim()) return "Informe o autor.";
    if (!categoria.trim()) return "Informe a categoria.";
    const a = Number(ano);
    if (!Number.isInteger(a) || a < 0 || a > 2100) return "Informe um ano válido (ex.: 1999).";
    const n = Number(nota.replace(",", "."));
    if (Number.isNaN(n) || n < 0 || n > 5) return "A nota deve estar entre 0 e 5.";
    return "";
  }

  async function salvar() {
    const problema = validar();
    if (problema) return Alert.alert("Dados inválidos", problema);

    const dados = {
      titulo: titulo.trim(),
      autor: autor.trim(),
      ano: Number(ano),
      categoria: categoria.trim(),
      nota: Number(nota.replace(",", ".")),
      disponivel,
    };

    setSalvando(true);
    try {
      const salvo = editando ? await atualizarLivro(livro.id, dados) : await criarLivro(dados);
      onSalvo(salvo);
    } catch (e) {
      Alert.alert("Erro ao salvar", e.message);
      setSalvando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={onCancelar}>
          <Text style={styles.back}>‹ Cancelar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{editando ? "Editar livro" : "Novo livro"}</Text>

        <Campo rotulo="Título" valor={titulo} onChange={setTitulo} />
        <Campo rotulo="Autor" valor={autor} onChange={setAutor} />
        <Campo rotulo="Ano de publicação" valor={ano} onChange={setAno} teclado="number-pad" />
        <Campo rotulo="Categoria" valor={categoria} onChange={setCategoria} />
        <Campo rotulo="Nota (0 a 5)" valor={nota} onChange={setNota} teclado="decimal-pad" />

        <View style={styles.switchRow}>
          <Text style={styles.label}>Disponível para empréstimo</Text>
          <Switch value={disponivel} onValueChange={setDisponivel} trackColor={{ true: GREEN }} />
        </View>

        <TouchableOpacity
          style={[styles.button, salvando && { opacity: 0.5 }]}
          onPress={salvar}
          disabled={salvando}
        >
          <Text style={styles.buttonText}>{salvando ? "Salvando..." : "Salvar"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Campo({ rotulo, valor, onChange, teclado }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{rotulo}</Text>
      <TextInput style={styles.input} value={valor} onChangeText={onChange} keyboardType={teclado} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 22, paddingBottom: 50 },
  back: { color: GREEN, fontSize: 18, fontWeight: "800", marginBottom: 12 },
  title: { fontSize: 28, fontWeight: "900", color: GREEN, marginBottom: 18 },
  label: { fontSize: 15, color: "#444444", fontWeight: "700", marginBottom: 6 },
  input: {
    borderWidth: 1.5, borderColor: "#CCCCCC", borderRadius: 12, paddingHorizontal: 14,
    paddingVertical: 11, fontSize: 16, color: "#111111",
  },
  switchRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginVertical: 10 },
  button: { backgroundColor: GREEN, borderRadius: 14, padding: 15, alignItems: "center", marginTop: 14 },
  buttonText: { color: "#FFFFFF", fontWeight: "800", fontSize: 16 },
});
