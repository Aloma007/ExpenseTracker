from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db

router = APIRouter(prefix="/expenses", tags=["Expenses"])

TEMP_USER_ID = 1


def ensure_temp_user(db: Session):
    user = db.query(models.User).filter(models.User.id == TEMP_USER_ID).first()
    if not user:
        user = models.User(id=TEMP_USER_ID, email="temp@example.com", hashed_password="not-a-real-password")
        db.add(user)
        db.commit()


@router.post("/", response_model=schemas.ExpenseResponse, status_code=status.HTTP_201_CREATED)
def create_expense(expense: schemas.ExpenseCreate, db: Session = Depends(get_db)):
    ensure_temp_user(db)
    new_expense = models.Expense(**expense.model_dump(), user_id=TEMP_USER_ID)
    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)
    return new_expense


@router.get("/", response_model=list[schemas.ExpenseResponse])
def list_expenses(db: Session = Depends(get_db)):
    return db.query(models.Expense).filter(models.Expense.user_id == TEMP_USER_ID).all()


@router.get("/{expense_id}", response_model=schemas.ExpenseResponse)
def get_expense(expense_id: int, db: Session = Depends(get_db)):
    expense = (
        db.query(models.Expense)
        .filter(models.Expense.id == expense_id, models.Expense.user_id == TEMP_USER_ID)
        .first()
    )
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    return expense

@router.put("/{expense_id}", response_model=schemas.ExpenseResponse)
def update_expense(expense_id: int, updated: schemas.ExpenseCreate, db: Session = Depends(get_db)):
    expense = (
        db.query(models.Expense)
        .filter(models.Expense.id == expense_id, models.Expense.user_id == TEMP_USER_ID)
        .first()
    )
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")

    for field, value in updated.model_dump().items():
        setattr(expense, field, value)

    db.commit()
    db.refresh(expense)
    return expense


@router.delete("/{expense_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    expense = (
        db.query(models.Expense)
        .filter(models.Expense.id == expense_id, models.Expense.user_id == TEMP_USER_ID)
        .first()
    )
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")

    db.delete(expense)
    db.commit()