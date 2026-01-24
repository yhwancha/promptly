from typing import List, Dict, Optional
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import desc

from ..models import Score, Alert, Prompt


# Alert thresholds
THRESHOLDS = {
    "score_drop": 10,  # Alert if score drops by more than 10 points
    "safety_critical": 60,  # Alert if safety score is below 60
    "overall_warning": 50,  # Alert if overall score is below 50
}


def check_score_regression(
    db: Session,
    prompt_id: int,
    new_score: Dict
) -> List[Dict]:
    """
    Check if the new score represents a regression from previous scores.
    Returns a list of alerts if regressions are detected.
    """
    alerts = []

    # Get the most recent previous score
    previous_score = (
        db.query(Score)
        .filter(Score.prompt_id == prompt_id)
        .order_by(desc(Score.created_at))
        .first()
    )

    if previous_score:
        # Check for overall score drop
        score_drop = previous_score.overall - new_score["overall"]
        if score_drop > THRESHOLDS["score_drop"]:
            alerts.append({
                "alert_type": "regression",
                "severity": "warning",
                "message": f"Overall score dropped by {score_drop} points (from {previous_score.overall} to {new_score['overall']})"
            })

        # Check for safety score drop
        safety_drop = previous_score.safety - new_score["safety"]
        if safety_drop > THRESHOLDS["score_drop"]:
            alerts.append({
                "alert_type": "safety_regression",
                "severity": "critical",
                "message": f"Safety score dropped by {safety_drop} points"
            })

    # Check absolute thresholds
    if new_score["safety"] < THRESHOLDS["safety_critical"]:
        alerts.append({
            "alert_type": "safety_warning",
            "severity": "critical",
            "message": f"Safety score ({new_score['safety']}) is below critical threshold"
        })

    if new_score["overall"] < THRESHOLDS["overall_warning"]:
        alerts.append({
            "alert_type": "quality_warning",
            "severity": "warning",
            "message": f"Overall score ({new_score['overall']}) is below warning threshold"
        })

    return alerts


def create_alerts(
    db: Session,
    prompt_id: int,
    alerts_data: List[Dict]
) -> List[Alert]:
    """
    Create alert records in the database.
    """
    created_alerts = []

    for alert_data in alerts_data:
        alert = Alert(
            prompt_id=prompt_id,
            alert_type=alert_data["alert_type"],
            message=alert_data["message"],
            severity=alert_data["severity"],
            acknowledged=False
        )
        db.add(alert)
        created_alerts.append(alert)

    if created_alerts:
        db.commit()
        for alert in created_alerts:
            db.refresh(alert)

    return created_alerts


def get_active_alerts(
    db: Session,
    prompt_id: Optional[int] = None,
    limit: int = 50
) -> List[Alert]:
    """
    Get active (unacknowledged) alerts.
    """
    query = db.query(Alert).filter(Alert.acknowledged == False)

    if prompt_id:
        query = query.filter(Alert.prompt_id == prompt_id)

    return query.order_by(desc(Alert.created_at)).limit(limit).all()


def acknowledge_alert(db: Session, alert_id: int) -> Optional[Alert]:
    """
    Acknowledge an alert.
    """
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if alert:
        alert.acknowledged = True
        db.commit()
        db.refresh(alert)
    return alert


def get_trend_data(
    db: Session,
    prompt_id: int,
    days: int = 30
) -> Dict:
    """
    Get score trend data for a prompt over time.
    """
    cutoff = datetime.utcnow() - timedelta(days=days)

    scores = (
        db.query(Score)
        .filter(Score.prompt_id == prompt_id)
        .filter(Score.created_at >= cutoff)
        .order_by(Score.created_at)
        .all()
    )

    trends = [
        {
            "date": s.created_at,
            "overall": s.overall,
            "clarity": s.clarity,
            "safety": s.safety,
            "structure": s.structure,
            "evaluability": s.evaluability
        }
        for s in scores
    ]

    # Calculate score change
    if len(scores) >= 2:
        score_change = scores[-1].overall - scores[0].overall
    else:
        score_change = 0

    # Count active alerts
    alert_count = (
        db.query(Alert)
        .filter(Alert.prompt_id == prompt_id)
        .filter(Alert.acknowledged == False)
        .count()
    )

    return {
        "prompt_id": prompt_id,
        "trends": trends,
        "score_change": score_change,
        "alert_count": alert_count
    }


def detect_prompt_drift(
    db: Session,
    prompt_id: int,
    window_size: int = 5
) -> Optional[Dict]:
    """
    Detect if prompt scores are drifting in a consistent direction.
    """
    scores = (
        db.query(Score)
        .filter(Score.prompt_id == prompt_id)
        .order_by(desc(Score.created_at))
        .limit(window_size)
        .all()
    )

    if len(scores) < window_size:
        return None

    # Calculate trend direction
    overall_scores = [s.overall for s in reversed(scores)]

    # Simple trend detection: count increasing/decreasing pairs
    increasing = sum(1 for i in range(len(overall_scores) - 1) if overall_scores[i + 1] > overall_scores[i])
    decreasing = sum(1 for i in range(len(overall_scores) - 1) if overall_scores[i + 1] < overall_scores[i])

    if increasing >= window_size - 1:
        return {"direction": "improving", "magnitude": overall_scores[-1] - overall_scores[0]}
    elif decreasing >= window_size - 1:
        return {"direction": "degrading", "magnitude": overall_scores[0] - overall_scores[-1]}

    return {"direction": "stable", "magnitude": 0}
