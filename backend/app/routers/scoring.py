from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from ..database import get_db
from ..models import Score, Prompt
from ..schemas import ScoreRequest, ScoreResponse, RewriteRequest, RewriteResponse
from ..services.scorer import score_prompt
from ..services.rewriter import rewrite_prompt
from ..services.alerting import check_score_regression, create_alerts

router = APIRouter()


@router.post("/score", response_model=ScoreResponse)
def score_prompt_endpoint(
    request: ScoreRequest,
    prompt_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """
    Score a prompt and return findings with risk flags.
    Optionally save the score if prompt_id is provided.
    """
    result = score_prompt(request.prompt_content)

    # If prompt_id is provided, save the score and check for alerts
    if prompt_id:
        prompt = db.query(Prompt).filter(Prompt.id == prompt_id).first()
        if not prompt:
            raise HTTPException(status_code=404, detail="Prompt not found")

        # Check for regressions
        alerts_data = check_score_regression(db, prompt_id, result)
        if alerts_data:
            create_alerts(db, prompt_id, alerts_data)

        # Save score
        score_record = Score(
            prompt_id=prompt_id,
            clarity=result["clarity"],
            safety=result["safety"],
            structure=result["structure"],
            evaluability=result["evaluability"],
            overall=result["overall"],
            findings=[f.model_dump() for f in result["findings"]],
            risk_flags=[rf.model_dump() for rf in result["risk_flags"]]
        )
        db.add(score_record)
        db.commit()

    return ScoreResponse(
        clarity=result["clarity"],
        safety=result["safety"],
        structure=result["structure"],
        evaluability=result["evaluability"],
        overall=result["overall"],
        findings=result["findings"],
        risk_flags=result["risk_flags"]
    )


@router.post("/rewrite", response_model=RewriteResponse)
def rewrite_prompt_endpoint(request: RewriteRequest):
    """
    Generate an improved version of the prompt with diff and rationale.
    """
    result = rewrite_prompt(request.prompt_content)

    return RewriteResponse(
        improved_prompt=result["improved_prompt"],
        diff=result["diff"],
        rationale=result["rationale"]
    )
