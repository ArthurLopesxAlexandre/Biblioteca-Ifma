import { useCallback, useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { alterarLivro, buscarLivro, excluirLivro } from "../api/livrosApi";
import { Carregando, ErroComTentarNovamente } from "../components/Estados";
import { GREEN, LIGHT_GREEN } from "../config";

export default function DetalheScreen({ id, onVoltar, onEditar }) {
  const [livro, setLivro] = useState(null);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const carregar = useCallback(async () => {
    setErro("");
    try {
      setLivro(await buscarLivro(id));
    } catch (e) {
      setErro(e.message);
    }
  }, [id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // PATCH: muda só a disponibilidade (empréstimo / devolução)
  async function alternarDisponibilidade() {
    setOcupado(true);
    try {
      setLivro(await alterarLivro(id, { disponivel: !livro.disponivel }));
    } catch (e) {
      Alert.alert("Erro", e.message);
    } finally {
      setOcupado(false);
    }
  }

  // DELETE: pede confirmação antes de excluir
  function confirmarExclusao() {
    Alert.alert("Excluir livro", `Deseja excluir "${livro.titulo}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          setOcupado(true);
          try {
            await excluirLivro(id);
            onVoltar();
          } catch (e) {
            setOcupado(false);
            Alert.alert("Erro ao excluir", e.message);
          }
        },
      },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={onVoltar}>
        <Text style={styles.back}>‹ Voltar</Text>
      </TouchableOpacity>

      {erro ? (
        <ErroComTentarNovamente mensagem={erro} onTentar={carregar} />
      ) : !livro ? (
        <Carregando />
      ) : (
        <View>
          <Text style={styles.icon}>📚</Text>
          <Text style={styles.title}>{livro.titulo}</Text>
          <Text style={styles.author}>{livro.autor}</Text>

          <View style={styles.box}>
            <Linha rotulo="Código" valor={`#${livro.id}`} />
            <Linha rotulo="Ano" valor={livro.ano} />
            <Linha rotulo="Categoria" valor={livro.categoria} />
            <Linha rotulo="Nota" valor={`⭐ ${Number(livro.nota).toFixed(1)}`} />
            <Linha
              rotulo="Situação"
              valor={livro.disponivel ? "Disponível" : "Emprestado"}
              cor={livro.disponivel ? GREEN : "#C0392B"}
            />
          </View>

          <TouchableOpacity
            style={[styles.button, ocupado && styles.disabled]}
            onPress={alternarDisponibilidade}
            disabled={ocupado}
          >
            <Text style={styles.buttonText}>
              {livro.disponivel ? "Registrar empréstimo" : "Registrar devolução"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.buttonOutline, ocupado && styles.disabled]}
            onPress={() => onEditar(livro)}
            disabled={ocupado}
          >
            <Text style={styles.buttonOutlineText}>Editar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.buttonDanger, ocupado && styles.disabled]}
            onPress={confirmarExclusao}
            disabled={ocupado}
          >
            <Text style={styles.buttonDangerText}>Excluir</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

function Linha({ rotulo, valor, cor }) {
  return (
    <View style={styles.linha}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <Text style={[styles.valor, cor && { color: cor }]}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 22, paddingBottom: 50 },
  back: { color: GREEN, fontSize: 18, fontWeight: "800", marginBottom: 16 },
  icon: { fontSize: 60, textAlign: "center" },
  title: { fontSize: 26, fontWeight: "900", color: "#111111", textAlign: "center", marginTop: 8 },
  author: { fontSize: 16, color: "#666666", textAlign: "center", marginTop: 4, marginBottom: 20 },
  box: { backgroundColor: LIGHT_GREEN, borderRadius: 16, padding: 16, marginBottom: 22 },
  linha: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8 },
  rotulo: { color: "#555555", fontSize: 16 },
  valor: { color: "#111111", fontSize: 16, fontWeight: "800" },
  button: { backgroundColor: GREEN, borderRadius: 14, padding: 15, alignItems: "center", marginBottom: 12 },
  buttonText: { color: "#FFFFFF", fontWeight: "800", fontSize: 16 },
  buttonOutline: {
    borderWidth: 1.5, borderColor: GREEN, borderRadius: 14, padding: 14, alignItems: "center", marginBottom: 12,
  },
  buttonOutlineText: { color: GREEN, fontWeight: "800", fontSize: 16 },
  buttonDanger: {
    borderWidth: 1.5, borderColor: "#C0392B", borderRadius: 14, padding: 14, alignItems: "center",
  },
  buttonDangerText: { color: "#C0392B", fontWeight: "800", fontSize: 16 },
  disabled: { opacity: 0.5 },
});
