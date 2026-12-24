# NairaLog 🪙

A personal expense tracker with a REST API backend and a responsive web interface. Create a private account, record what you spend, and see where your money goes.

![KoboLog dashboard](docs/dashboard.png)

## Features

- Register and log in with a private account
- Add, edit and delete expenses
- Filter expenses by category
- See your total spending and a breakdown per category
- Donut chart of spending by category
- Your data is private: other users can never see or change it
- Responsive design that works on phones and laptops

## Tech stack

| Layer | Tools |
|---|---|
| Backend | Python, FastAPI, SQLAlchemy |
| Database | SQLite |
| Authentication | JWT tokens, bcrypt password hashing |
| Testing | pytest |
| Frontend | HTML, Tailwind CSS, JavaScript, Chart.js |

## Run it locally

**1. Clone the project**
```bash
git clone https://github.com/Aloma007/ExpenseTracker.git
cd ExpenseTracker
```

**2. Create and activate a virtual environment**
```bash
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux
```

**3. Install the packages**
```bash
pip install -r requirements.txt
```

**4. Create a `.env` file** in the project root:
```
SECRET_KEY=your-long-random-string
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```
Generate a secret key with:
```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

**5. Start the API**
```bash
uvicorn app.main:app --reload
```
The interactive API docs are at `http://127.0.0.1:8000/docs`.

**6. Open the frontend**
Open `frontend/index.html` with the VS Code **Live Server** extension (it runs at `http://127.0.0.1:5500`).

## API endpoints

Interactive docs are available at `/docs` while the server is running.

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/register` | No | Create an account |
| POST | `/auth/login` | No | Log in and receive a token |
| GET | `/auth/me` | Yes | Get the logged-in user |
| POST | `/expenses/` | Yes | Add an expense |
| GET | `/expenses/` | Yes | List your expenses (optional `category`, `start_date`, `end_date` filters) |
| GET | `/expenses/summary` | Yes | Total spent and totals per category |
| GET | `/expenses/{id}` | Yes | Get one expense |
| PUT | `/expenses/{id}` | Yes | Update an expense |
| DELETE | `/expenses/{id}` | Yes | Delete an expense |

## Running the tests

The automated tests use a temporary in-memory database, so your real data is never touched.

```bash
python -m pytest -v
```

The tests cover registration, login, expense CRUD, filters, the summary, and making sure one user can never see another user's expenses.

**Live demo:** https://your-frontend-address.onrender.com

## Roadmap

- [ ] Monthly budgets with warnings
- [ ] Income tracking
- [ ] Export to CSV
- [ ] Email verification and password reset
- [ ] Deployment (PostgreSQL and online hosting)

## Author

Built by [Aloma007](https://github.com/Aloma007) as a backend development practice project.
