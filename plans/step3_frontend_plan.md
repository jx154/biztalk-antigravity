# STEP 3. 프론트엔드 구현 계획 (`plans/step3_frontend_plan.md`)

> **기준 문서**: [PRD_업무말투변환기.md](../PRD_업무말투변환기.md), [AGENTS.md](../AGENTS.md), [frontend-design SKILL.md](../.agents/skills/frontend-design/SKILL.md)  
> **목적**: 순수 HTML5 / CSS3 / Vanilla JS 기반의 업무 말투 변환기 UI 구현 및 백엔드 연동 검증

---

## 1. 디자인 및 레이아웃 방향 (`frontend-design` + PRD 범위 균형)

PRD 원칙 1(핵심 기능 우선, 과도한 디자인 고도화 제외)을 지키면서 깔끔하고 신뢰감 있는 에디터 워크벤치 스타일을 적용합니다.

- **컬러 토큰**:
  - 배경: `#F6F8FB` / 작업 영역(Surface): `#FFFFFF`
  - 주 텍스트(Ink): `#141E30` / 보조 텍스트: `#526075`
  - 액센트(선택/주요 액션): `#1D4ED8` (호버 `#1E40AF`), 선택 배경 `#EFF6FF`
  - 경계선: `#DCE2EC` / 상태 성공(복사 완료): `#0F766E`
- **타이포그래피**: 한국어 가독성이 높은 시스템 산세리프(`"Pretendard", "Noto Sans KR", "Malgun Gothic", sans-serif`), 본문 `15px~16px`, 줄간격 `1.6`
- **레이아웃**: 최대 너비 `760px` 중앙 정렬 단일 워크스페이스 (모바일 반응형 대응)
  1. 상단 헤더 (서비스 제목 및 한 줄 안내)
  2. **수신 대상 선택** 버튼 4종 (`상사/임원`, `타팀 동료`, `고객/외부`, `팀 내 동료`) — 단일 선택 `active` 토글
  3. **원문 입력 영역** (`textarea` `#inputText`) + `[변환하기]` 버튼 + 로딩 상태 표시
  4. **변환 결과 출력 영역** (`textarea` `#outputText` 읽기 전용) + `[복사하기]` 버튼 및 복사 완료 피드백

---

## 2. 구현 대상 파일 (3개)

1. **`frontend/index.html`**
   - 시맨틱 HTML5 구조 (`header`, `main`, `section`)
   - 수신 대상 버튼 4종 (`data-target="boss" | "colleague" | "client" | "team"`, 기본 1개 선택 또는 미선택 시 안내)
   - 원문 입력창 (`#inputText`), `[변환하기]` 버튼 (`#convertBtn`), 로딩 인디케이터 (`#loadingIndicator`)
   - 변환 결과창 (`#outputText`), `[복사하기]` 버튼 (`#copyBtn`), 상태/오류 메시지 영역 (`#statusMessage`)
   - `css/style.css` 및 `js/app.js` 연결

2. **`frontend/css/style.css`**
   - CSS 변수 기반 컬러/간격 토큰 정의
   - `.target-btn.active` 상태 스타일 (파란색 계열 강조)
   - 버튼 비활성화/로딩 스피너 스타일
   - 키보드 포커스(`:focus-visible`) 및 모바일 반응형(`@media (max-width: 640px)`)

3. **`frontend/js/app.js`**
   - `const API_BASE = "http://localhost:8000";` (로컬 및 `Go Live` 모두 호환, 배포 시 변경 위치 명시)
   - 수신 대상 버튼 클릭 시 단일 `active` 클래스 토글
   - `[변환하기]` 클릭 시 입력값/대상 검증 후 `POST ${API_BASE}/api/convert` 호출 (`fetch`)
   - 로딩 상태(`setLoading(true/false)`) 제어 및 HTTP 오류(`422`/`500`)·네트워크 오류 안내
   - `[복사하기]` 클릭 시 `navigator.clipboard.writeText()` 실행 및 복사 완료 피드백 표시

---

## 3. 검증 계획 (Goal-Driven Verification)

구현 완료 후 실행 중인 `http://localhost:8000` FastAPI 서버(또는 `Go Live`) 환경에서 **Playwright MCP**로 아래 항목을 검증합니다.

1. `http://localhost:8000/` 접속 및 화면 렌더링 확인
2. 수신 대상 버튼 4종 클릭 시 단일 `active` 토글 동작 확인
3. 원문 입력 후 `[변환하기]` 클릭 → 로딩 표시 후 `POST /api/convert` 응답이 `#outputText`에 출력되는지 확인
4. `[복사하기]` 버튼 클릭 동작 및 피드백 확인

---

## 4. 문서 최신화 계획 (`AGENTS.md` §7)

- 검증 완료 후 [PRD_업무말투변환기.md](../PRD_업무말투변환기.md)의 `2. 완료 체크리스트` (프론트엔드 항목 6개) 및 `8. 단계별 구현 순서` (`STEP 3. 프론트엔드 구현`)에 `[x]` 체크 표시를 반영합니다.
