"""Testes automatizados da API (execute com:  pip install pytest httpx  e depois  pytest -v)."""
from fastapi.testclient import TestClient

import main

client = TestClient(main.app)

NOVO = {"titulo": "Livro de Teste", "autor": "Autor Teste", "ano": 2024, "categoria": "Teste"}


def test_raiz():
    r = client.get("/")
    assert r.status_code == 200


def test_listar_e_consultar():
    r = client.get("/livros")
    assert r.status_code == 200 and len(r.json()) >= 1
    primeiro = r.json()[0]
    r = client.get(f"/livros/{primeiro['id']}")
    assert r.status_code == 200 and r.json()["titulo"] == primeiro["titulo"]


def test_consultar_inexistente():
    assert client.get("/livros/999999").status_code == 404


def test_ciclo_completo_crud():
    # POST
    r = client.post("/livros", json=NOVO)
    assert r.status_code == 201
    livro = r.json()
    assert livro["disponivel"] is True
    # PUT
    r = client.put(f"/livros/{livro['id']}", json={**NOVO, "titulo": "Título Alterado"})
    assert r.status_code == 200 and r.json()["titulo"] == "Título Alterado"
    # PATCH
    r = client.patch(f"/livros/{livro['id']}", json={"disponivel": False})
    assert r.status_code == 200 and r.json()["disponivel"] is False
    assert r.json()["titulo"] == "Título Alterado"
    # DELETE
    assert client.delete(f"/livros/{livro['id']}").status_code == 204
    assert client.get(f"/livros/{livro['id']}").status_code == 404


def test_validacao():
    assert client.post("/livros", json={"titulo": "Sem autor"}).status_code == 422
    assert client.post("/livros", json={**NOVO, "titulo": ""}).status_code == 422


def test_busca_e_categorias():
    r = client.get("/livros", params={"busca": "orwell"})
    assert r.status_code == 200 and any("Orwell" in l["autor"] for l in r.json())
    assert "Romance" in client.get("/categorias").json()
