# AGENTS.md — 업무 말투 변환기 (`biztalk_antigravity`)

이 문서는 **업무 말투 변환기** 프로젝트를 개발할 때 Antigravity 에이전트가 따라야 할 프로젝트 개요, 아키텍처 기준, 개발 규칙을 정의합니다.

---

## 1. 프로젝트 개요

- **프로젝트명**: 업무 말투 변환기 (`biztalk_antigravity`)
- **목적**: 사용자가 전달하고 싶은 내용을 편하게 입력하고 수신 대상을 선택하면, AI가 상황에 맞는 적절한 비즈니스 말투로 자동 변환해 주는 웹 서비스 (One Day 바이브 코딩 프로젝트)
- **핵심 가치**: "완벽한 서비스"가 아닌 **"명세대로 정확히 작동하는 서비스"** 구현
- **참고 문서**:
  - [개요서_업무말투변환기.md](./개요서_업무말투변환기.md) — 서비스 배경, 핵심 기능, 실습 흐름
  - [PRD_업무말투변환기.md](./PRD_업무말투변환기.md) — 완료 체크리스트, API 명세, 디렉토리 구조, 구현 순서 (최종 구현 기준)

### 수신 대상 (4종 고정)
| 코드 (`target_audience`) | 대상 | 변환 톤 |
|---|---|---|
| `boss` | 상사 / 임원 | 격식 있고 공손한 경어체, 간결한 보고형 |
| `colleague` | 타팀 동료 | 정중하면서도 협조적인 업무 어조 |
| `client` | 고객 / 외부 | 친절하고 신뢰감을 주는 서비스 어조 |
| `team` | 팀 내 동료 | 간결하고 실무적인 어조 |

---

## 2. 기술 스택 및 프로젝트 구조

### 기술 스택
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+, 프레임워크 미사용)
- **Backend**: Python 3.11+, FastAPI, Uvicorn, Pydantic
- **AI / LLM**: `langchain`, `langchain-upstage`, Upstage `Solar-Pro4`
- **환경 변수**: `python-dotenv` (`.env` 기반 `UPSTAGE_API_KEY` 관리)
- **배포**: GitHub + Vercel (프론트엔드 및 백엔드 연동)

### 목표 디렉토리 구조 (PRD 기준)
```text
biztalk_antigravity/
├── .agents/                    # 에이전트 MCP 설정 및 프로젝트 스킬
│   ├── mcp_config.json         # github, context7, playwright MCP
│   └── skills/                 # frontend-design, karpathy-guidelines
├── .venv/                      # Python 가상환경 (Git 제외 권장)
├── backend/
│   ├── main.py                 # FastAPI 앱, CORS, 정적 페이지(index.html) 라우팅
│   ├── routers/
│   │   └── convert.py          # POST /api/convert 라우터
│   ├── services/
│   │   └── tone_converter.py   # LangChain + Upstage Solar-Pro4 연동
│   ├── prompts/
│   │   └── templates.py        # 수신 대상별 프롬프트 템플릿
│   ├── models/
│   │   └── schemas.py          # Pydantic 요청/응답 스키마
│   └── requirements.txt        # 최신 패키지 버전 명시
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── .env                        # API 키 (Git 제외)
├── .gitignore
├── PRD_업무말투변환기.md
├── 개요서_업무말투변환기.md
└── AGENTS.md
```

> **참고**: 현재 레포지토리는 초기 기획·환경 설정 단계이며, `backend/`, `frontend/`, `.venv/`는 STEP 1~3에 따라 순차적으로 생성합니다.

---

## 3. 핵심 개발 원칙 (바이브 코딩 3원칙 + Karpathy Guidelines)

에이전트는 코드를 작성·수정하기 전에 아래 원칙을 반드시 준수합니다.

1. **범위 엄수 (Scope Control)**
   - `PRD_업무말투변환기.md`의 **완료 체크리스트**와 **필수 기능(F-01 ~ F-06)**에 정의된 내용만 구현합니다.
   - 요청하지 않은 기능(로그인/회원가입, DB 연동 및 변환 이력 저장, 과도한 에러 재시도 로직, 불필요한 추상화)을 임의로 추가하지 않습니다.
2. **조사 먼저, 구현 나중 (Research First)**
   - 외부 라이브러리(`langchain`, `langchain-upstage`, `fastapi` 등) 및 `Solar-Pro4` 연동 코드를 작성하기 전에 `context7` MCP 또는 공식 문서를 통해 최신 API/클래스 시그니처(`ChatUpstage`, 모델명 등)와 패키지 버전을 먼저 확인합니다.
   - 불확실한 가정이나 모호한 요구사항이 있으면 추측해 구현하지 말고 먼저 사용자에게 질문합니다.
3. **버그는 분석 먼저, 수정 나중 (Root Cause First)**
   - 에러 발생 시 코드를 바로 덮어쓰지 않고, 원인을 먼저 분석·설명한 뒤 최소 범위로 수정합니다.
4. **단순성 및 외과적 수정 (Simplicity & Surgical Changes)**
   - 문제를 해결하는 최소한의 명확한 코드를 작성합니다.
   - 요청과 무관한 기존 코드, 주석, 포맷팅을 임의로 변경하거나 리팩토링하지 않습니다.
5. **목표 기반 검증 (Goal-Driven Verification)**
   - 구현 후 반드시 실행 가능한 검증(`uvicorn` 기동, `/health` 및 `/docs` 확인, `POST /api/convert` 호출, 프론트엔드 UI/버튼/복사 동작 확인)을 수행하고 결과를 보고합니다.

---

## 4. 백엔드 및 API 규칙

- **엔드포인트**:
  - `GET /health` → `{"status": "ok"}`
  - `POST /api/convert` → 요청 `{ "text": str, "target_audience": "boss" | "colleague" | "client" | "team" }`, 응답 `{ "converted_text": str, "target_audience": str, "original_text": str }`
  - `GET /docs` → FastAPI 기본 Swagger UI 제공
  - 정적 페이지 라우팅 → FastAPI 서버에서 `frontend/index.html` 서빙 지원
- **입력 검증 및 오류 처리**:
  - `text`는 공백이 아닌 1자 이상이어야 하며, `target_audience`는 허용된 4종 외의 값이 들어오면 `422` 검증 오류를 반환합니다.
  - LLM 호출 실패 시 내부 스택 트레이스나 키를 노출하지 않고 `500` 오류 메시지를 반환합니다.
- **CORS 설정**:
  - 로컬 프론트엔드 테스트가 가능하도록 `CORSMiddleware`를 설정하되, 배포 시에는 실제 도메인 기준으로 제한할 수 있게 구성합니다.
- **의존성 및 가상환경**:
  - 패키지는 전역 환경이 아닌 `.venv`에 설치하고, `backend/requirements.txt`에 버전을 명시합니다.

---

## 5. 프론트엔드 규칙

- 프레임워크 없이 순수 **HTML5 / CSS3 / Vanilla JS**로 구현합니다.
- 필수 UI 요소:
  - 원문 입력창 (`textarea`)
  - 수신 대상 선택 버튼 4종 (`boss`, `colleague`, `client`, `team` — 단일 선택 `active` 토글)
  - `[변환하기]` 버튼 및 API 호출 중 로딩 상태 표시
  - 변환 결과 출력 영역 및 `[복사하기]` 클립보드 복사 기능
- UI 디자인이나 스타일링 작업 시 `.agents/skills/frontend-design/SKILL.md`의 가이드를 참고하되, PRD의 **원칙 1(핵심 기능 우선)** 범위를 벗어나 과도하게 복잡해지지 않도록 균형을 유지합니다.
- `app.js`의 `API_BASE`는 로컬(`http://localhost:8000`)과 배포 환경 전환이 명확히 보이도록 관리합니다.

---

## 6. 보안, 환경 변수 및 도구 사용 규칙

- **민감 정보 보호**:
  - `.env` 파일의 내용(예: `UPSTAGE_API_KEY`)을 읽거나 터미널/응답에 출력하지 않습니다.
  - `.gitignore`에는 `.env`를 포함해 `.venv/`, `__pycache__/`, `*.pyc`, `.DS_Store`, `node_modules/`가 누락되지 않도록 유지합니다.
- **MCP 활용 (`.agents/mcp_config.json`)**:
  - `context7`: 최신 라이브러리(`langchain-upstage`, `fastapi` 등) 문서 및 버전 확인 시 우선 활용
  - `playwright`: 프론트엔드 화면 렌더링 및 변환/복사 플로우 브라우저 검증 시 활용
  - `github`: 레포지토리 연동 및 확인 시 활용 (단, 사용자 승인 없는 강제 푸시/커밋 금지)
- **프로젝트 스킬 (`.agents/skills/`)**:
  - 코드 작성·리뷰 시 `karpathy-guidelines` 준수
  - UI 설계·스타일링 시 `frontend-design` 참고

---

### 7 @PRD_업무말투변환기.md 문서와 AGENTS.md 문서 항상 최신화 하기
* 모든 변경사항이 발생하면 (예를 들어 기능이나 요구사항이 변경 되거나, 화면명세가 변경되거나, Source Code가 변경 되거나 라이브러리 버전이 변경되면) 관련된 markdown 문서들도 반드시 업데이트 합니다. 
* 구현이 완료된 사항들은 `@PRD_업무말투변환기.md\2. 완료 체크리스트`에 모두 체크표시를 해서 완료 되었음을 반드시 표시하세요.
* `@PRD_업무말투변환기.md\8. 단계별 구현 순서` 에서도 단계별로 구현이 완료되면 체크표시를 해서 완료 되었음을 반드시 표시하세요.

---

### 8 Plan 수립한 결과를 plans/ 폴더에 md 형식으로 저장해 주세요. 
* 단계별 구현을 요청하면 먼저 단계별 plan markdown 문서를 @plans/ 폴더 아래에 작성하세요. 
* Plan을 작성하고 확인을 받으세요.  