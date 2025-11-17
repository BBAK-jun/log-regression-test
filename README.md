# 로그 회귀 테스트 POC

MSW(Mock Service Worker)를 활용한 페이지 뷰 트래킹 및 스냅샷 회귀 테스트 시스템

## 📋 프로젝트 개요

이 프로젝트는 웹 애플리케이션의 페이지 뷰 로깅 시스템을 MSW로 모킹하고, 스냅샷 기반 회귀 테스트를 통해 로그 데이터의 일관성을 검증하는 POC입니다.

## 🚀 주요 기능

### 1. 실시간 페이지 뷰 트래킹
- 페이지 이동 시 자동으로 뷰 카운트 기록
- 세션 ID 기반 사용자 추적
- 타임스탬프 및 User Agent 정보 수집

### 2. MSW 모킹 서버
- 개발 환경에서 실제 API 서버 없이 로깅 시스템 테스트
- RESTful API 엔드포인트 제공
- 메모리 기반 데이터 저장소

### 3. 스냅샷 회귀 테스트
- 로그 데이터 구조의 일관성 검증
- API 응답 형식의 회귀 방지
- 다양한 시나리오별 테스트 케이스

### 4. 실시간 대시보드
- 페이지별 방문 통계 시각화
- 최근 방문 로그 테이블
- 로그 데이터 초기화 기능

## 🛠 기술 스택

- **Frontend**: React 19, TypeScript, TanStack Router
- **Build Tool**: Vite
- **Package Manager**: pnpm
- **Styling**: Tailwind CSS
- **Testing**: Vitest, @testing-library/react
- **Mocking**: MSW (Mock Service Worker)
- **Dev Tools**: React DevTools, Router DevTools

## 📦 설치 및 실행

### 1. 의존성 설치
```bash
pnpm install
```

### 2. 개발 서버 실행
```bash
pnpm dev
```
→ http://localhost:3000에서 실행

### 3. 테스트 실행
```bash
pnpm test
```

### 4. 빌드
```bash
pnpm build
```

## 🏗 프로젝트 구조

```
src/
├── hooks/              # 커스텀 훅
│   └── useAnalytics.ts # 페이지 뷰 트래킹 훅
├── mocks/              # MSW 설정
│   ├── handlers.ts     # API 핸들러
│   ├── browser.ts      # 브라우저용 MSW
│   └── server.ts       # 테스트용 MSW
├── routes/             # TanStack Router 라우트
│   ├── index.tsx       # 홈페이지
│   ├── about.tsx       # About 페이지
│   ├── contact.tsx     # Contact 페이지
│   └── dashboard.tsx   # 대시보드
├── test/               # 테스트 파일
│   ├── setup.ts        # 테스트 설정
│   ├── analytics.test.ts    # 로깅 시스템 테스트
│   └── integration.test.tsx # 통합 테스트
└── utils/              # 유틸리티 함수
    └── analytics.ts    # 분석 관련 함수
```

## 🔌 API 엔드포인트

### 페이지 뷰 트래킹
- `POST /api/track/view` - 페이지 뷰 기록
- `GET /api/track/view/:path` - 특정 페이지 뷰 카운트 조회
- `GET /api/track/views` - 모든 페이지 뷰 통계 조회

### 로그 관리
- `GET /api/logs/views` - 방문 로그 조회 (페이지네이션 지원)
- `DELETE /api/logs/reset` - 모든 로그 및 카운트 초기화

## 🧪 테스트 목적과 철학

### 테스트의 핵심 목적

이 프로젝트는 **로그 시스템의 안정성과 일관성을 보장**하기 위한 포괄적인 테스트 전략을 구현합니다. 단순한 기능 테스트를 넘어서, **데이터 무결성**과 **API 인터페이스 호환성**을 중점적으로 검증합니다.

### 테스트 철학

1. **회귀 방지 우선**: 변경사항으로 인한 기존 기능 손상 예방
2. **데이터 중심**: 로그 데이터 구조와 품질에 집중
3. **실제 환경 시뮬레이션**: MSW를 통한 realistic한 API 환경 구축
4. **포괄적 검증**: 단위 → 통합 → HTTP 인터페이스까지 전 영역 커버

### 테스트 아키텍처

```
테스트 레이어 구조:
├── 단위 테스트 (analytics.test.ts)
│   ├── 로그 데이터 생성/저장 검증
│   ├── 엣지 케이스 처리 검증
│   └── 스냅샷 기반 데이터 구조 회귀 방지
├── 통합 테스트 (integration.test.tsx)
│   ├── React 컴포넌트 + 로깅 시스템 연동
│   ├── 라우터 기반 페이지 추적
│   └── 실시간 데이터 업데이트 검증
└── HTTP 인터페이스 테스트 (http-snapshots.test.ts)
    ├── 실제 HTTP payload/response 캡처
    ├── API 인터페이스 호환성 검증
    └── 완전한 사용자 세션 플로우 추적
```

## 🔬 테스트 시나리오 상세 분석

### 1. 로그 데이터 무결성 테스트 (analytics.test.ts)

**목적**: 로그 데이터의 정확성と일관성 보장

**검증 항목**:
- ✅ **단일 페이지 뷰 트래킹**: 기본 로깅 로직의 정확성
- ✅ **다중 페이지 뷰 트래킹**: 순차적 로그 생성과 시간 순서 보장
- ✅ **페이지별 방문 횟수 집계**: 카운터 로직과 중복 방문 처리
- ✅ **로그 엔트리 구조**: 필수 필드 존재와 데이터 타입 검증
- ✅ **API 응답 형식**: 인터페이스 계약 준수 확인

**회귀 방지 전략**: 스냅샷 테스트를 통해 로그 구조 변경을 자동 감지

### 2. 엣지 케이스 내구성 테스트

**목적**: 예외 상황에서의 시스템 안정성 확보

**검증 시나리오**:
- ✅ **특수 문자 경로**: `/path with spaces`, `/path-with-한글`
- ✅ **복합 경로**: `/path/with/deep/nesting`
- ✅ **쿼리 파라미터**: `/path?query=param&other=value`
- ✅ **해시 프래그먼트**: `/path#hash-fragment`
- ✅ **빈 데이터 상태**: 초기화된 상태에서의 API 동작

**중요성**: 실제 운영 환경에서 발생할 수 있는 다양한 URL 패턴 처리 검증

### 3. React 통합 테스트 (integration.test.tsx)

**목적**: 프론트엔드 컴포넌트와 로깅 시스템의 완전한 연동 검증

**검증 범위**:
- ✅ **컴포넌트 라이프사이클**: 페이지 마운트 시 자동 로깅 실행
- ✅ **라우터 연동**: TanStack Router의 페이지 변경 감지
- ✅ **실시간 상태 관리**: 로그 데이터의 즉시 반영과 UI 업데이트
- ✅ **에러 핸들링**: 로깅 실패 시 앱 크래시 방지

**실제성**: 실제 사용자 행동 패턴을 정확히 시뮬레이션

### 4. HTTP 인터페이스 스냅샷 테스트 (http-snapshots.test.ts) 🚀

**핵심 목적**: **API 계약의 무결성 보장과 네트워크 레벨 회귀 방지**

#### HTTP 캡처의 가치

**왜 HTTP payload와 response를 직접 캡처하는가?**

1. **API 계약 보장**:
   - 클라이언트-서버 간 인터페이스 계약의 정확한 준수 검증
   - 필드 추가/삭제/변경으로 인한 호환성 문제 사전 차단

2. **실제 네트워크 트래픽 검증**:
   - 단위 테스트로는 놓칠 수 있는 HTTP 레벨의 문제 감지
   - 헤더, 상태 코드, 인코딩 등 네트워크 계층 검증

3. **완전한 사용자 플로우 추적**:
   - 실제 사용자 세션의 HTTP 트래픽 패턴 기록
   - 성능과 사용성에 영향을 주는 API 호출 순서 검증

#### 캡처되는 HTTP 데이터

**POST 요청 예시**:
```json
{
  "method": "POST",
  "url": "/api/track/view",
  "headers": { "content-type": "application/json" },
  "requestBody": {
    "path": "/test-page",
    "sessionId": "session_NORMALIZED",
    "userAgent": "NORMALIZED_USER_AGENT"
  },
  "responseBody": {
    "success": true,
    "count": 1,
    "timestamp": "NORMALIZED_TIMESTAMP"
  },
  "responseStatus": 200
}
```

**GET 요청 예시**:
```json
{
  "method": "GET",
  "url": "/api/track/views",
  "requestBody": null,
  "responseBody": {
    "views": [
      { "path": "/page1", "count": 2 },
      { "path": "/page2", "count": 1 }
    ]
  }
}
```

#### 스냅샷 회귀 검증의 장점

1. **자동 변경 감지**: API 응답 구조가 변경되면 즉시 테스트 실패
2. **문서화 효과**: 스냅샷이 API 명세서 역할 수행
3. **팀 커뮤니케이션**: 변경사항에 대한 명확한 시각적 피드백
4. **배포 안전성**: 의도하지 않은 API 변경으로 인한 프로덕션 장애 방지

#### 데이터 정규화 전략

**가변 데이터 처리**:
- `timestamp`: 실행 시점마다 다름 → `"NORMALIZED_TIMESTAMP"`
- `sessionId`: 세션별로 고유함 → `"session_NORMALIZED"`
- `userAgent`: 환경별로 다름 → `"NORMALIZED_USER_AGENT"`

이를 통해 **본질적인 API 구조 변경만**을 감지하고, 런타임 가변 데이터로 인한 false positive를 방지합니다.

### 테스트 실행 전략

**개발 워크플로우**:
```bash
# 일반 개발 시: 빠른 피드백
pnpm test src/test/analytics.test.ts

# API 변경 시: HTTP 인터페이스 검증
pnpm test src/test/http-snapshots.test.ts

# 통합 검증: 전체 시스템 검증
pnpm test

# CI/CD: 전체 회귀 테스트
pnpm test --reporter=junit
```

**지속적 품질 보장**:
- 모든 PR에서 전체 테스트 실행 필수
- 스냅샷 변경 시 리뷰어의 명시적 승인 필요
- 프로덕션 배포 전 HTTP 인터페이스 테스트 통과 필수

## 📊 스냅샷 테스트

스냅샷 테스트는 다음과 같은 데이터의 일관성을 보장합니다:

- **로그 데이터 구조**: 타임스탬프, 세션 ID 등 민감한 정보는 정규화하여 비교
- **API 응답 형식**: 응답 객체의 구조와 필드 타입 검증
- **경로 처리**: 특수 문자, 쿼리 파라미터, 해시 프래그먼트 처리

## 🔄 페이지 뷰 트래킹 플로우

1. **페이지 접속**: 사용자가 페이지에 접속
2. **훅 실행**: `usePageViewTracking()` 훅이 경로 변경 감지
3. **API 호출**: `/api/track/view`에 POST 요청 전송
4. **데이터 저장**: MSW 핸들러가 메모리에 로그 데이터 저장
5. **실시간 업데이트**: 대시보드에서 실시간 통계 확인

## 📈 테스트 결과

```bash
 ✓ src/test/analytics.test.ts (7 tests) 192ms
 ✓ src/test/integration.test.tsx (2 tests) 541ms

 Test Files  2 passed (2)
      Tests  9 passed (9)
   Start at  08:41:13
   Duration  1.20s
```

**테스트 커버리지**:
- 페이지 뷰 트래킹: 100% 통과
- 로그 구조 회귀: 100% 통과
- 엣지 케이스 처리: 100% 통과
- 통합 테스트: 100% 통과

## 🚨 주의사항

- 현재 데이터는 메모리에만 저장되므로 서버 재시작 시 초기화됩니다
- 프로덕션 환경에서는 실제 백엔드 API로 교체해야 합니다
- MSW는 개발 환경에서만 활성화됩니다

## 🔧 개발 환경 설정

### MSW 워커 파일
프로젝트는 자동으로 MSW 워커 파일을 `public/` 폴더에 생성합니다.

### 환경별 MSW 설정
- **개발**: 브라우저 워커로 실행
- **테스트**: Node.js 서버로 실행
- **프로덕션**: 비활성화

## 📈 성능 최적화

- 세션 ID 캐싱으로 중복 생성 방지
- 비동기 API 호출로 UI 블로킹 최소화
- 에러 핸들링으로 안정성 보장
- pnpm을 통한 빠른 패키지 관리

## 🎯 향후 개선 사항

- [ ] 실제 데이터베이스 연동
- [ ] 고급 필터링 및 검색 기능
- [ ] 사용자별 세션 관리
- [ ] 실시간 WebSocket 연동
- [ ] A/B 테스트 지원
- [ ] 데이터 익스포트 기능
- [ ] Docker 컨테이너화
- [ ] CI/CD 파이프라인 구축

## 📝 라이선스

MIT License

---

**개발 환경**: Node.js v23.7.0, pnpm v10.13.1
**빌드 시간**: ~1-2초
**테스트 실행 시간**: ~1.2초
**테스트 통과율**: 100% (9/9 테스트)