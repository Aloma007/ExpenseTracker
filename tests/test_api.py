from tests.conftest import register_and_login

EXPENSE = {"amount": 12.5, "description": "Breakfast", "category": "Food", "date": "2026-12-01"}


def test_register_and_duplicate(client):
    r = client.post("/auth/register", json={"email": "a@example.com", "password": "MyPassword123"})
    assert r.status_code == 201
    assert "password" not in r.json()

    r = client.post("/auth/register", json={"email": "a@example.com", "password": "MyPassword123"})
    assert r.status_code == 400


def test_weak_password_rejected(client):
    r = client.post("/auth/register", json={"email": "a@example.com", "password": "123"})
    assert r.status_code == 422


def test_wrong_password_fails(client):
    client.post("/auth/register", json={"email": "a@example.com", "password": "MyPassword123"})
    r = client.post("/auth/login", data={"username": "a@example.com", "password": "WrongPass999"})
    assert r.status_code == 401


def test_expenses_require_login(client):
    assert client.get("/expenses/").status_code == 401


def test_create_and_list_expense(client):
    headers = register_and_login(client)
    r = client.post("/expenses/", json=EXPENSE, headers=headers)
    assert r.status_code == 201
    assert r.json()["amount"] == 12.5

    r = client.get("/expenses/", headers=headers)
    assert r.status_code == 200
    assert len(r.json()) == 1


def test_negative_amount_rejected(client):
    headers = register_and_login(client)
    r = client.post("/expenses/", json={**EXPENSE, "amount": -5}, headers=headers)
    assert r.status_code == 422


def test_update_and_delete(client):
    headers = register_and_login(client)
    expense_id = client.post("/expenses/", json=EXPENSE, headers=headers).json()["id"]

    r = client.put(f"/expenses/{expense_id}", json={**EXPENSE, "amount": 30}, headers=headers)
    assert r.status_code == 200
    assert r.json()["amount"] == 30

    assert client.delete(f"/expenses/{expense_id}", headers=headers).status_code == 204
    assert client.get(f"/expenses/{expense_id}", headers=headers).status_code == 404


def test_category_filter_and_summary(client):
    headers = register_and_login(client)
    client.post("/expenses/", json=EXPENSE, headers=headers)
    client.post("/expenses/", json={**EXPENSE, "category": "Transport", "amount": 20}, headers=headers)

    r = client.get("/expenses/?category=Food", headers=headers)
    assert len(r.json()) == 1

    summary = client.get("/expenses/summary", headers=headers).json()
    assert summary["total"] == 32.5
    assert summary["by_category"]["Transport"] == 20


def test_users_cannot_see_each_others_expenses(client):
    headers_a = register_and_login(client, "a@example.com", "MyPassword123")
    headers_b = register_and_login(client, "b@example.com", "AnotherPass456")

    expense_id = client.post("/expenses/", json=EXPENSE, headers=headers_a).json()["id"]

    assert client.get("/expenses/", headers=headers_b).json() == []
    assert client.get(f"/expenses/{expense_id}", headers=headers_b).status_code == 404
    assert client.delete(f"/expenses/{expense_id}", headers=headers_b).status_code == 404
    assert client.get(f"/expenses/{expense_id}", headers=headers_a).status_code == 200