from fastapi import FastAPI

app = FastAPI(
    title="Expense Tracker API",
    description="Track your expenses with a simple REST API",
    version="1.0.0",
)


@app.get("/")
def root():
    return {"message": "Expense Tracker API is running"}