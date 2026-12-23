# Swagger UI API 테스트 결과 보고서

- **테스트 일시**: 2026-12-23 16:43 ~ 16:44 (KST)
- **테스트 대상 URL**: `http://localhost:8000/docs` (업무 말투 변환기 API `1.0.0`, OAS `3.1`)
- **테스트 도구**: Playwright MCP (Headless Chromium `1280x900`)
- **종합 결과**: **PASS (2 / 2 테스트 통과)**

---

## 1. 테스트 요약

| 번호 | 엔드포인트 | 메서드 | 예상 상태 코드 | 실제 상태 코드 | 결과 | 증적 스크린샷 |
|---|---|---|---|---|---|---|
| 1 | `/health` | `GET` | `200` | `200` | **PASS** | [health_get_result-2026-12-23T07-43-43-792Z.png](./health_get_result-2026-12-23T07-43-43-792Z.png) |
| 2 | `/api/convert` | `POST` | `200` | `200` | **PASS** | [convert_post_result-2026-12-23T07-44-25-813Z.png](./convert_post_result-2026-12-23T07-44-25-813Z.png) |

---

## 2. 상세 테스트 결과

### 2-1. `GET /health`

- **Request URL**: `http://localhost:8000/health`
- **Curl**:
  ```bash
  curl -X 'GET' \
    'http://localhost:8000/health' \
    -H 'accept: */*'
  ```
- **Response Status**: `200`
- **Response Headers**:
  - `content-length`: `15`
  - `content-type`: `application/json`
  - `date`: `Wed, 23 Dec 2026 07:43:37 GMT`
  - `server`: `uvicorn`
  - `vary`: `Origin`
- **Response Body**:
  ```json
  {
    "status": "ok"
  }
  ```
- **검증 결과**: 서버 정상 기동 및 `{"status": "ok"}` 응답 확인 (**PASS**)

---

### 2-2. `POST /api/convert`

- **Request URL**: `http://localhost:8000/api/convert`
- **Request Body**:
  ```json
  {
    "text": "내일까지 보고서 제출 어려울 것 같음",
    "target_audience": "boss"
  }
  ```
- **Curl**:
  ```bash
  curl -X 'POST' \
    'http://localhost:8000/api/convert' \
    -H 'accept: */*' \
    -H 'Content-Type: application/json' \
    -d '{
  "text": "내일까지 보고서 제출 어려울 것 같음",
  "target_audience": "boss"
  }'
  ```
- **Response Status**: `200`
- **Response Headers**:
  - `access-control-allow-origin`: `*`
  - `content-length`: `615`
  - `content-type`: `application/json`
  - `date`: `Wed, 23 Dec 2026 07:44:15 GMT`
  - `server`: `uvicorn`
  - `vary`: `Origin`
- **Response Body**:
  ```json
  {
    "converted_text": "[보고서 제출 일정 관련 보고]\n\n금일 추진 중인 보고서 제출 건과 관련하여, 현행 일정으로는 내일 중 제출이 어려울 것으로 판단되어 보고드립니다.\n\n예상치 못한 업무 과중 및 자료 정리에 추가적인 시간이 소요되어 부득이하게 일정이 지연될 것으로 예상됩니다. 정확한 제출 가능 시점은 추후 다시 안내드리겠습니다.\n\n업무에 차질을 드려 죄송합니다. 검토 부탁드립니다.",
    "target_audience": "boss",
    "original_text": "내일까지 보고서 제출 어려울 것 같음"
  }
  ```
- **검증 결과**: Upstage `solar-pro4` 연동 말투 변환 응답 및 CORS 헤더(`access-control-allow-origin: *`) 정상 확인 (**PASS**)
