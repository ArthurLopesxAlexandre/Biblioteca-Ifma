import { useEffect, useState } from "react";
import { BackHandler, StatusBar, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import DetalheScreen from "./src/screens/DetalheScreen";
import FormScreen from "./src/screens/FormScreen";
import ListaScreen from "./src/screens/ListaScreen";

// Navegação simples por estado: { nome: "lista" | "detalhe" | "form", id?, livro? }
export default function App() {
  const [tela, setTela] = useState({ nome: "lista" });

  const irParaLista = () => setTela({ nome: "lista" });

  // Botão "voltar" do Android: detalhe/form -> lista
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (tela.nome !== "lista") {
        irParaLista();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [tela]);

    return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" />
        {/* "key" força recarregar a lista (e buscar os dados atualizados na API) ao voltar */}
        {tela.nome === "lista" && (
          <ListaScreen
            key="lista"
            onAbrir={(id) => setTela({ nome: "detalhe", id })}
            onNovo={() => setTela({ nome: "form", livro: null })}
          />
        )}
        {tela.nome === "detalhe" && (
          <DetalheScreen
            id={tela.id}
            onVoltar={irParaLista}
            onEditar={(livro) => setTela({ nome: "form", livro })}
          />
        )}
        {tela.nome === "form" && (
          <FormScreen
            livro={tela.livro}
            onCancelar={irParaLista}
            onSalvo={(livro) => setTela({ nome: "detalhe", id: livro.id })}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
});