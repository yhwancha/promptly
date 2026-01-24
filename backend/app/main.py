from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine, Base
from .routers import prompts, scoring, eval, golden_sets, metrics

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Promptly API",
    description="Prompt Quality Scoring Platform",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(prompts.router, prefix="/api/prompts", tags=["prompts"])
app.include_router(scoring.router, prefix="/api", tags=["scoring"])
app.include_router(eval.router, prefix="/api/eval", tags=["eval"])
app.include_router(golden_sets.router, prefix="/api/golden-sets", tags=["golden-sets"])
app.include_router(metrics.router, prefix="/api", tags=["metrics"])


@app.get("/")
def root():
    return {"message": "Welcome to Promptly API", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "healthy"}
