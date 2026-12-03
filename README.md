# Biblioteca IFMA — Aplicativo Móvel + API (4º Bimestre)

Duas partes: `api/` (FastAPI + SQLite) e `app/` (React Native + Expo).

## 1. Rodar a API
```bash
cd api
python -m venv .venv
.venv\Scripts\activate            # Windows  (Linux/macOS: source .venv/bin/activate)
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
Swagger: http://127.0.0.1:8000/docs — o banco `biblioteca.db` é criado e populado automaticamente.
Testes automatizados: `pip install pytest` e depois `pytest -v`.

## 2. Rodar o aplicativo
A pasta `app/` contém o código (`App.js` e `src/`). Para montar o projeto Expo:
```bash
npx create-expo-app biblioteca-ifma-app
cd biblioteca-ifma-app
npx expo install react-native-safe-area-context
```
Depois copie `App.js` e a pasta `src/` de `app/` para dentro do projeto (substituindo o `App.js`),
edite `src/config.js` com o endereço da API e execute `npm start`.

| Onde o app roda | Valor de `API_URL` |
|---|---|
| Celular físico (Expo Go) | `http://IP_DO_COMPUTADOR:8000` (mesma rede Wi-Fi) |
| Emulador Android | `http://10.0.2.2:8000` |
| Simulador iOS / navegador | `http://127.0.0.1:8000` |

No Windows, libere a porta 8000 no firewall se o celular não conseguir conectar.

## Endpoints
| Método | Rota | Função |
|---|---|---|
| GET | `/livros?busca=&categoria=` | Lista (com filtros) |
| GET | `/livros/{id}` | Consulta um livro |
| POST | `/livros` | Cadastra |
| PUT | `/livros/{id}` | Atualiza todos os campos |
| PATCH | `/livros/{id}` | Atualiza campos parciais (empréstimo/devolução) |
| DELETE | `/livros/{id}` | Exclui |
| GET | `/categorias` | Lista categorias |
"# Biblioteca-Ifma" 
