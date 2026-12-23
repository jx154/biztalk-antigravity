from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from models.schemas import HealthResponse
from routers import convert

FRONTEND_DIR = Path(__file__).resolve().parents[1] / "frontend"

app = FastAPI(
    title="업무 말투 변환기 API",
    description="수신 대상에 맞춰 비즈니스 말투를 변환하는 FastAPI 백엔드",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 배포 시 실제 도메인으로 제한
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(convert.router, prefix="/api")


@app.get("/health", response_model=HealthResponse, tags=["health"])
async def health_check() -> HealthResponse:
    """서버 정상 동작 여부를 확인한다."""
    return HealthResponse(status="ok")


@app.get("/", include_in_schema=False)
async def serve_index():
    """프론트엔드 index.html 정적 페이지를 서빙한다."""
    index_file = FRONTEND_DIR / "index.html"
    if index_file.is_file():
        return FileResponse(index_file)
    return {"message": "Frontend index.html is not created yet."}


for asset_dir in ("css", "js"):
    target_dir = FRONTEND_DIR / asset_dir
    if target_dir.is_dir():
        app.mount(f"/{asset_dir}", StaticFiles(directory=target_dir), name=asset_dir)
