from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from ..database import get_db
from ..schemas import AlertResponse, MetricsResponse
from ..services.alerting import get_active_alerts, acknowledge_alert, get_trend_data

router = APIRouter()


@router.get("/metrics/{prompt_id}", response_model=MetricsResponse)
def get_metrics(prompt_id: int, days: int = 30, db: Session = Depends(get_db)):
    """
    Get trend data and metrics for a prompt.
    """
    result = get_trend_data(db, prompt_id, days)
    return result


@router.get("/alerts", response_model=List[AlertResponse])
def list_alerts(
    prompt_id: Optional[int] = None,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """
    Get active (unacknowledged) alerts.
    """
    alerts = get_active_alerts(db, prompt_id, limit)
    return alerts


@router.put("/alerts/{alert_id}/acknowledge", response_model=AlertResponse)
def ack_alert(alert_id: int, db: Session = Depends(get_db)):
    """
    Acknowledge an alert.
    """
    alert = acknowledge_alert(db, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    return alert
