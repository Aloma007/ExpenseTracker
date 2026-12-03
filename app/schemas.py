from datetime import date
from pydantic import BaseModel, Field


class ExpenseBase(BaseModel):
    amount: float = Field(gt=0)
    description: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=50)
    date: date


class ExpenseCreate(ExpenseBase):
    pass


class ExpenseResponse(ExpenseBase):
    id: int

    model_config = {"from_attributes": True}    

class SummaryResponse(BaseModel):
    total: float
    by_category: dict[str, float]