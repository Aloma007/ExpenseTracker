from fastapi import FastAPI

from app import models
from app.database import engine

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Expense Tracker API",
    description="Track your expenses with a simple REST API",
    version="1.0.0",
)


@app.get("/")
def root():
    return {"message": "Expense Tracker API is running"}