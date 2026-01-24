from sqlalchemy import Column, Integer, String, Text, Float, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from .database import Base


class Prompt(Base):
    __tablename__ = "prompts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    version = Column(Integer, default=1)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class Score(Base):
    __tablename__ = "scores"

    id = Column(Integer, primary_key=True, index=True)
    prompt_id = Column(Integer, ForeignKey("prompts.id"), nullable=False)
    clarity = Column(Integer)
    safety = Column(Integer)
    structure = Column(Integer)
    evaluability = Column(Integer)
    overall = Column(Integer)
    findings = Column(JSON)
    risk_flags = Column(JSON)
    created_at = Column(DateTime, server_default=func.now())


class GoldenSet(Base):
    __tablename__ = "golden_sets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    inputs = Column(JSON)
    expected_outputs = Column(JSON)
    created_at = Column(DateTime, server_default=func.now())


class Evaluation(Base):
    __tablename__ = "evaluations"

    id = Column(Integer, primary_key=True, index=True)
    prompt_id = Column(Integer, ForeignKey("prompts.id"), nullable=False)
    golden_set_id = Column(Integer, ForeignKey("golden_sets.id"), nullable=False)
    format_compliance = Column(Float)
    task_accuracy = Column(Float)
    hallucination_score = Column(Float)
    cost_tokens = Column(Integer)
    latency_ms = Column(Integer)
    created_at = Column(DateTime, server_default=func.now())


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    prompt_id = Column(Integer, ForeignKey("prompts.id"), nullable=False)
    alert_type = Column(String(50))
    message = Column(Text)
    severity = Column(String(20))
    acknowledged = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
