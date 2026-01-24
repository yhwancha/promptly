from typing import List, Dict, Optional
from sqlalchemy.orm import Session

from ..models import Prompt, GoldenSet, Evaluation
from .mock_llm import batch_evaluate


def run_evaluation(
    db: Session,
    prompt_id: int,
    golden_set_id: int
) -> Dict:
    """
    Run evaluation of a prompt against a golden set.
    """
    # Fetch prompt
    prompt = db.query(Prompt).filter(Prompt.id == prompt_id).first()
    if not prompt:
        raise ValueError(f"Prompt {prompt_id} not found")

    # Fetch golden set
    golden_set = db.query(GoldenSet).filter(GoldenSet.id == golden_set_id).first()
    if not golden_set:
        raise ValueError(f"Golden set {golden_set_id} not found")

    # Run batch evaluation
    inputs = golden_set.inputs or []
    expected_outputs = golden_set.expected_outputs or []

    eval_results = batch_evaluate(prompt.content, inputs, expected_outputs)

    # Create evaluation record
    evaluation = Evaluation(
        prompt_id=prompt_id,
        golden_set_id=golden_set_id,
        format_compliance=eval_results["aggregate"]["format_compliance"],
        task_accuracy=eval_results["aggregate"]["task_accuracy"],
        hallucination_score=eval_results["aggregate"]["hallucination_score"],
        cost_tokens=eval_results["aggregate"]["total_tokens"],
        latency_ms=eval_results["aggregate"]["avg_latency_ms"]
    )

    db.add(evaluation)
    db.commit()
    db.refresh(evaluation)

    return {
        "evaluation_id": evaluation.id,
        "prompt_id": prompt_id,
        "golden_set_id": golden_set_id,
        "aggregate": eval_results["aggregate"],
        "individual_results": eval_results["results"]
    }


def get_evaluation_history(
    db: Session,
    prompt_id: int,
    limit: int = 20
) -> List[Dict]:
    """
    Get evaluation history for a prompt.
    """
    evaluations = (
        db.query(Evaluation)
        .filter(Evaluation.prompt_id == prompt_id)
        .order_by(Evaluation.created_at.desc())
        .limit(limit)
        .all()
    )

    return [
        {
            "id": e.id,
            "prompt_id": e.prompt_id,
            "golden_set_id": e.golden_set_id,
            "format_compliance": e.format_compliance,
            "task_accuracy": e.task_accuracy,
            "hallucination_score": e.hallucination_score,
            "cost_tokens": e.cost_tokens,
            "latency_ms": e.latency_ms,
            "created_at": e.created_at
        }
        for e in evaluations
    ]


def compare_evaluations(
    db: Session,
    eval_id_1: int,
    eval_id_2: int
) -> Dict:
    """
    Compare two evaluations.
    """
    eval1 = db.query(Evaluation).filter(Evaluation.id == eval_id_1).first()
    eval2 = db.query(Evaluation).filter(Evaluation.id == eval_id_2).first()

    if not eval1 or not eval2:
        raise ValueError("One or both evaluations not found")

    return {
        "evaluation_1": {
            "id": eval1.id,
            "format_compliance": eval1.format_compliance,
            "task_accuracy": eval1.task_accuracy,
            "hallucination_score": eval1.hallucination_score,
        },
        "evaluation_2": {
            "id": eval2.id,
            "format_compliance": eval2.format_compliance,
            "task_accuracy": eval2.task_accuracy,
            "hallucination_score": eval2.hallucination_score,
        },
        "delta": {
            "format_compliance": eval2.format_compliance - eval1.format_compliance,
            "task_accuracy": eval2.task_accuracy - eval1.task_accuracy,
            "hallucination_score": eval2.hallucination_score - eval1.hallucination_score,
        }
    }
