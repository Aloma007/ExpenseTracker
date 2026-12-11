from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI

from app import models
from app.database import engine
from app.routers import expenses, users

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Expense Tracker API",
    description="Track your expenses with a simple REST API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(expenses.router)
app.include_router(users.router)


@app.get("/")
def root():
    return {"message": "Expense Tracker API is running"}