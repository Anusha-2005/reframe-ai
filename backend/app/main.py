
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
expose_headers=[
    "X-Canvas-Width",
    "X-Canvas-Height",
    "X-Target-Orientation"
],
from app.api.images import router as images_router

app = FastAPI(
    title="Reframe AI",
    description="AI-powered image orientation transformation",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(images_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to Reframe AI",
        "status": "running"
    }


@app.get("/api/health")
def health():
    return {"status": "healthy"}
