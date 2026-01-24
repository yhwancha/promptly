from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..schemas import EvalRequest, EvalResponse
from ..services.eval_harness import run_evaluation, get_evaluation_history

router = APIRouter()


@router.post("", response_model=dict)
def run_eval(request: EvalRequest, db: Session = Depends(get_db)):
    """
    Run evaluation of a prompt against a golden set.
    """
    try:
        result = run_evaluation(db, request.prompt_id, request.golden_set_id)
        return result
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/history/{prompt_id}", response_model=List[EvalResponse])
def get_history(prompt_id: int, limit: int = 20, db: Session = Depends(get_db)):
    """
    Get evaluation history for a prompt.
    """
    history = get_evaluation_history(db, prompt_id, limit)
    return history
