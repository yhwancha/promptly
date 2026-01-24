from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models import GoldenSet
from ..schemas import GoldenSetCreate, GoldenSetResponse

router = APIRouter()


@router.get("", response_model=List[GoldenSetResponse])
def list_golden_sets(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """List all golden sets."""
    golden_sets = db.query(GoldenSet).offset(skip).limit(limit).all()
    return golden_sets


@router.post("", response_model=GoldenSetResponse)
def create_golden_set(golden_set: GoldenSetCreate, db: Session = Depends(get_db)):
    """Create a new golden set."""
    db_golden_set = GoldenSet(
        name=golden_set.name,
        inputs=golden_set.inputs,
        expected_outputs=golden_set.expected_outputs
    )
    db.add(db_golden_set)
    db.commit()
    db.refresh(db_golden_set)
    return db_golden_set


@router.get("/{golden_set_id}", response_model=GoldenSetResponse)
def get_golden_set(golden_set_id: int, db: Session = Depends(get_db)):
    """Get a specific golden set by ID."""
    golden_set = db.query(GoldenSet).filter(GoldenSet.id == golden_set_id).first()
    if not golden_set:
        raise HTTPException(status_code=404, detail="Golden set not found")
    return golden_set


@router.delete("/{golden_set_id}")
def delete_golden_set(golden_set_id: int, db: Session = Depends(get_db)):
    """Delete a golden set."""
    golden_set = db.query(GoldenSet).filter(GoldenSet.id == golden_set_id).first()
    if not golden_set:
        raise HTTPException(status_code=404, detail="Golden set not found")

    db.delete(golden_set)
    db.commit()
    return {"message": "Golden set deleted successfully"}
