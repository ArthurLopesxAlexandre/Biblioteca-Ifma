"""API da Biblioteca IFMA - 4º Bimestre.

CRUD completo de livros com FastAPI + SQLite (módulo sqlite3 da biblioteca padrão).
Executar:  uvicorn main:app --reload --host 0.0.0.0 --port 8000
Documentação automática (Swagger): http://127.0.0.1:8000/docs
"""
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

DB_PATH = Path(__file__).with_name("biblioteca.db")

app = FastAPI(title="API da Biblioteca IFMA", version="1.0.0")

# Libera o acesso de outros endereços (necessário para testar o app no navegador/web).
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------- Modelos
class LivroEntrada(BaseModel):
    """Dados recebidos em POST e PUT (todos os campos obrigatórios, exceto os com padrão)."""
    titulo: str = Field(..., min_length=1, max_length=150)
    autor: str = Field(..., min_length=1, max_length=100)
    ano: int = Field(..., ge=0, le=2100)
    categoria: str = Field(..., min_length=1, max_length=50)
    disponivel: bool = True
    nota: float = Field(0, ge=0, le=5)


class LivroParcial(BaseModel):
    """Dados recebidos em PATCH (qualquer campo é opcional)."""
    titulo: Optional[str] = Field(None, min_length=1, max_length=150)
    autor: Optional[str] = Field(None, min_length=1, max_length=100)
    ano: Optional[int] = Field(None, ge=0, le=2100)
    categoria: Optional[str] = Field(None, min_length=1, max_length=50)
    disponivel: Optional[bool] = None
    nota: Optional[float] = Field(None, ge=0, le=5)


# ---------------------------------------------------------------- Banco de dados
@contextmanager
def conexao():
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    try:
        yield con
        con.commit()
    finally:
        con.close()


LIVROS_INICIAIS = [
    ("Dom Casmurro", "Machado de Assis", 1899, "Romance", 1, 4.7),
    ("O Pequeno Príncipe", "Antoine de Saint-Exupéry", 1943, "Infantil", 1, 4.9),
    ("1984", "George Orwell", 1949, "Ficção", 0, 4.8),
    ("A Hora da Estrela", "Clarice Lispector", 1977, "Romance", 1, 4.5),
    ("Lógica de Programação", "Edécio Fernando Iepsen", 2021, "Tecnologia", 1, 4.8),
    ("Banco de Dados", "Elmasri / Navathe", 2018, "Tecnologia", 1, 4.6),
    ("Engenharia de Software", "Ian Sommerville", 2011, "Tecnologia", 0, 4.7),
]


def iniciar_banco():
    with conexao() as con:
        con.execute(
            """CREATE TABLE IF NOT EXISTS livros (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                titulo TEXT NOT NULL,
                autor TEXT NOT NULL,
                ano INTEGER NOT NULL,
                categoria TEXT NOT NULL,
                disponivel INTEGER NOT NULL DEFAULT 1,
                nota REAL NOT NULL DEFAULT 0
            )"""
        )
        total = con.execute("SELECT COUNT(*) FROM livros").fetchone()[0]
        if total == 0:
            con.executemany(
                "INSERT INTO livros (titulo, autor, ano, categoria, disponivel, nota) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                LIVROS_INICIAIS,
            )


def linha_para_dict(linha: sqlite3.Row) -> dict:
    livro = dict(linha)
    livro["disponivel"] = bool(livro["disponivel"])
    return livro


def obter_ou_404(con: sqlite3.Connection, livro_id: int) -> sqlite3.Row:
    linha = con.execute("SELECT * FROM livros WHERE id = ?", (livro_id,)).fetchone()
    if linha is None:
        raise HTTPException(status_code=404, detail="Livro não encontrado")
    return linha


iniciar_banco()


# ---------------------------------------------------------------- Rotas
@app.get("/")
def inicio():
    return {"mensagem": "API da Biblioteca IFMA funcionando!"}


@app.get("/livros")
def listar_livros(
    busca: Optional[str] = Query(None, description="Texto presente no título ou no autor"),
    categoria: Optional[str] = Query(None, description="Filtra por categoria"),
):
    """GET - lista todos os livros (com filtros opcionais)."""
    sql = "SELECT * FROM livros WHERE 1=1"
    params: list = []
    if busca:
        sql += " AND (titulo LIKE ? OR autor LIKE ?)"
        params += [f"%{busca}%", f"%{busca}%"]
    if categoria:
        sql += " AND categoria = ?"
        params.append(categoria)
    sql += " ORDER BY titulo COLLATE NOCASE"
    with conexao() as con:
        return [linha_para_dict(l) for l in con.execute(sql, params).fetchall()]


@app.get("/categorias")
def listar_categorias():
    with conexao() as con:
        linhas = con.execute("SELECT DISTINCT categoria FROM livros ORDER BY categoria").fetchall()
    return [l["categoria"] for l in linhas]


@app.get("/livros/{livro_id}")
def buscar_livro(livro_id: int):
    """GET - consulta um livro pelo id (404 se não existir)."""
    with conexao() as con:
        return linha_para_dict(obter_ou_404(con, livro_id))


@app.post("/livros", status_code=201)
def cadastrar_livro(livro: LivroEntrada):
    """POST - cadastra um novo livro."""
    with conexao() as con:
        cur = con.execute(
            "INSERT INTO livros (titulo, autor, ano, categoria, disponivel, nota) "
            "VALUES (?, ?, ?, ?, ?, ?)",
            (livro.titulo.strip(), livro.autor.strip(), livro.ano,
             livro.categoria.strip(), int(livro.disponivel), livro.nota),
        )
        return linha_para_dict(obter_ou_404(con, cur.lastrowid))


@app.put("/livros/{livro_id}")
def atualizar_livro(livro_id: int, livro: LivroEntrada):
    """PUT - substitui todos os dados de um livro."""
    with conexao() as con:
        obter_ou_404(con, livro_id)
        con.execute(
            "UPDATE livros SET titulo=?, autor=?, ano=?, categoria=?, disponivel=?, nota=? "
            "WHERE id=?",
            (livro.titulo.strip(), livro.autor.strip(), livro.ano,
             livro.categoria.strip(), int(livro.disponivel), livro.nota, livro_id),
        )
        return linha_para_dict(obter_ou_404(con, livro_id))


@app.patch("/livros/{livro_id}")
def alterar_livro(livro_id: int, dados: LivroParcial):
    """PATCH - altera apenas os campos enviados (ex.: disponibilidade)."""
    campos = dados.model_dump(exclude_unset=True, exclude_none=True)
    with conexao() as con:
        obter_ou_404(con, livro_id)
        if campos:
            if "disponivel" in campos:
                campos["disponivel"] = int(campos["disponivel"])
            # Os nomes das colunas vêm do modelo (não do usuário), então é seguro montar o SQL.
            sets = ", ".join(f"{nome} = ?" for nome in campos)
            con.execute(f"UPDATE livros SET {sets} WHERE id = ?", [*campos.values(), livro_id])
        return linha_para_dict(obter_ou_404(con, livro_id))


@app.delete("/livros/{livro_id}", status_code=204)
def excluir_livro(livro_id: int):
    """DELETE - remove um livro."""
    with conexao() as con:
        obter_ou_404(con, livro_id)
        con.execute("DELETE FROM livros WHERE id = ?", (livro_id,))
    return Response(status_code=204)
