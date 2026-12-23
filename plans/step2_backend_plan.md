# STEP 2. 백엔드 구현 계획 (`plans/step2_backend_plan.md`)

> **기준 문서**: [PRD_업무말투변환기.md](../PRD_업무말투변환기.md), [AGENTS.md](../AGENTS.md)  
> **목적**: FastAPI + LangChain(`langchain-upstage`) + Upstage `solar-pro4` 기반 백엔드 API 서버 구현 및 검증

---

## 1. 사전 조사 결과 (`context7` 확인)

- **Upstage 모델명**: 공식 문서 기준 `"solar-pro4"` (소문자) 사용  
  *(참고: PRD 본문 예시의 `"solar-Pro4"` 표기는 실제 API 호출 시 `"solar-pro4"`로 적용)*
- **`langchain-upstage` (`0.7.7`)**:
  - `from langchain_upstage import ChatUpstage`
  - `from langchain_core.messages import SystemMessage, HumanMessage`
  - `UPSTAGE_API_KEY` 환경 변수를 자동 참조 (`python-dotenv`의 `load_dotenv()`로 `.env` 로드)
  - `chat = ChatUpstage(model="solar-pro4")` → `chat.invoke([SystemMessage(...), HumanMessage(...)])` → `response.content`
- **FastAPI (`0.168.4`)**:
  - `CORSMiddleware` 설정 (`allow_origins=["*"]`, `allow_methods=["*"]`, `allow_headers=["*"]`)
  - `StaticFiles` / `FileResponse`를 통한 `frontend/index.html` 정적 페이지 라우팅 (STEP 3 이전에도 서버 기동이 실패하지 않도록 `frontend` 경로 존재 여부를 안전하게 처리)

---

## 2. 구현 범위 및 파일별 상세 계획

PRD 4장(필수 기능 F-01~F-06) 및 7장(API 명세) 범위만 구현하며, 로그인·DB·이력 저장 등 제외 기능은 추가하지 않습니다.

1. **`backend/models/schemas.py`** — Pydantic 요청/응답 스키마
   - `TargetAudience = Literal["boss", "colleague", "client", "team"]` (허용된 4종 외 값 입력 시 `422` 자동 검증)
   - `ConvertRequest`: `text: str` (`Field(..., min_length=1)` + 공백만 입력 시 검증 오류 처리), `target_audience: TargetAudience`
   - `ConvertResponse`: `converted_text: str`, `target_audience: TargetAudience`, `original_text: str`
   - `HealthResponse`: `status: str = "ok"`

2. **`backend/prompts/templates.py`** — 수신 대상별 프롬프트 템플릿
   - `PROMPTS: dict[str, str]` (`boss`, `colleague`, `client`, `team` 4종)
   - PRD 5장의 수신 대상별 톤 전략을 반영한 시스템 프롬프트 정의

3. **`backend/services/tone_converter.py`** — LLM 연동 서비스
   - `load_dotenv()`로 프로젝트 루트 `.env` 로드
   - `ChatUpstage(model="solar-pro4")` 호출 함수 `convert_tone(text: str, target_audience: str) -> str` 구현
   - API 키 누락·호출 실패 시 키나 스택 트레이스를 노출하지 않고 예외 전파

4. **`backend/routers/convert.py`** — API 라우터
   - `POST /api/convert` 엔드포인트 구현 (`ConvertRequest` → `convert_tone()` → `ConvertResponse`)
   - LLM 호출 오류 시 `HTTPException(status_code=500, detail="LLM API 호출 중 오류가 발생했습니다.")` 반환

5. **`backend/main.py`** — FastAPI 앱 및 라우팅 설정
   - `FastAPI(title="업무 말투 변환기 API")` 초기화 (`/docs` Swagger UI 기본 제공)
   - `CORSMiddleware` 등록
   - `GET /health` → `{"status": "ok"}`
   - `convert.router` 등록 (`prefix="/api"`)
   - 정적 페이지 라우팅: `frontend/index.html` 서빙 (`/` 및 정적 자산 경로; 파일 미생성 시에도 안전하게 동작)

---

## 3. 검증 계획 (Goal-Driven Verification)

구현 완료 후 `.venv` 환경에서 `uvicorn main:app --port 8000`을 기동하여 아래 항목을 검증합니다.

1. `GET /health` 호출 → `200 OK`, `{"status": "ok"}` 확인
2. `GET /docs` 접속 → Swagger UI 정상 응답(`200 OK`) 확인
3. `POST /api/convert` 유효성 검증 테스트 → 빈 문자열 / 잘못된 `target_audience` 입력 시 `422` 반환 확인
4. `POST /api/convert` 실제 변환 테스트 → `boss` 등 수신 대상 지정 시 `200 OK` 및 `converted_text` 반환 확인

---

## 4. 문서 최신화 계획 (`AGENTS.md` §7)

- 검증 완료 후 [PRD_업무말투변환기.md](../PRD_업무말투변환기.md)의 `2. 완료 체크리스트` (백엔드 항목) 및 `8. 단계별 구현 순서` (`STEP 2. 백엔드 구현`)에 `[x]` 체크 표시를 반영합니다.
