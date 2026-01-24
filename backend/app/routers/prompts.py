from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models import Prompt
from ..schemas import PromptCreate, PromptUpdate, PromptResponse

router = APIRouter()


@router.get("", response_model=List[PromptResponse])
def list_prompts(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """List all prompts."""
    prompts = db.query(Prompt).offset(skip).limit(limit).all()
    return prompts


@router.post("", response_model=PromptResponse)
def create_prompt(prompt: PromptCreate, db: Session = Depends(get_db)):
    """Create a new prompt."""
    db_prompt = Prompt(
        name=prompt.name,
        content=prompt.content,
        version=1
    )
    db.add(db_prompt)
    db.commit()
    db.refresh(db_prompt)
    return db_prompt


@router.get("/{prompt_id}", response_model=PromptResponse)
def get_prompt(prompt_id: int, db: Session = Depends(get_db)):
    """Get a specific prompt by ID."""
    prompt = db.query(Prompt).filter(Prompt.id == prompt_id).first()
    if not prompt:
        raise HTTPException(status_code=404, detail="Prompt not found")
    return prompt


@router.put("/{prompt_id}", response_model=PromptResponse)
def update_prompt(prompt_id: int, prompt_update: PromptUpdate, db: Session = Depends(get_db)):
    """Update a prompt."""
    prompt = db.query(Prompt).filter(Prompt.id == prompt_id).first()
    if not prompt:
        raise HTTPException(status_code=404, detail="Prompt not found")

    if prompt_update.name is not None:
        prompt.name = prompt_update.name
    if prompt_update.content is not None:
        prompt.content = prompt_update.content
        prompt.version += 1

    db.commit()
    db.refresh(prompt)
    return prompt


@router.delete("/{prompt_id}")
def delete_prompt(prompt_id: int, db: Session = Depends(get_db)):
    """Delete a prompt."""
    prompt = db.query(Prompt).filter(Prompt.id == prompt_id).first()
    if not prompt:
        raise HTTPException(status_code=404, detail="Prompt not found")

    db.delete(prompt)
    db.commit()
    return {"message": "Prompt deleted successfully"}
