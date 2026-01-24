from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime


# Prompt schemas
class PromptBase(BaseModel):
    name: str
    content: str


class PromptCreate(PromptBase):
    pass


class PromptUpdate(BaseModel):
    name: Optional[str] = None
    content: Optional[str] = None


class PromptResponse(PromptBase):
    id: int
    version: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Score schemas
class RiskFlag(BaseModel):
    category: str  # critical, warning, info
    type: str
    message: str
    location: Optional[str] = None


class Finding(BaseModel):
    criterion: str
    score: int
    details: List[str]


class ScoreRequest(BaseModel):
    prompt_content: str


class ScoreResponse(BaseModel):
    clarity: int
    safety: int
    structure: int
    evaluability: int
    overall: int
    findings: List[Finding]
    risk_flags: List[RiskFlag]


class ScoreRecord(ScoreResponse):
    id: int
    prompt_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Rewrite schemas
class RewriteRequest(BaseModel):
    prompt_content: str


class RewriteDiff(BaseModel):
    original: str
    improved: str
    changes: List[dict]


class RewriteResponse(BaseModel):
    improved_prompt: str
    diff: RewriteDiff
    rationale: List[str]


# Golden Set schemas
class GoldenSetBase(BaseModel):
    name: str
    inputs: List[str]
    expected_outputs: List[str]


class GoldenSetCreate(GoldenSetBase):
    pass


class GoldenSetResponse(GoldenSetBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Evaluation schemas
class EvalRequest(BaseModel):
    prompt_id: int
    golden_set_id: int


class EvalResponse(BaseModel):
    id: int
    prompt_id: int
    golden_set_id: int
    format_compliance: float
    task_accuracy: float
    hallucination_score: float
    cost_tokens: int
    latency_ms: int
    created_at: datetime

    class Config:
        from_attributes = True


# Alert schemas
class AlertResponse(BaseModel):
    id: int
    prompt_id: int
    alert_type: str
    message: str
    severity: str
    acknowledged: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Metrics schemas
class TrendPoint(BaseModel):
    date: datetime
    overall: int
    clarity: int
    safety: int
    structure: int
    evaluability: int


class MetricsResponse(BaseModel):
    prompt_id: int
    trends: List[TrendPoint]
    score_change: int
    alert_count: int
