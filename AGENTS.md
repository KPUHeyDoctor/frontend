# HeyDoctor Frontend - AI Agent & Engineering Guide

이 문서는 `frontend` 레포지토리의 **단일 진실 공급원(Single Source of Truth)** 개발 규칙입니다. 모든 AI 코딩 에이전트(Claude Code, Codex, Gemini/Antigravity)와 개발자는 코드 작성·수정·리뷰 시 본 규칙을 준수해야 합니다.

---

## 1. 프로젝트 개요 및 기술 스택

- **Framework**: React 18 (Create React App / `react-scripts` 5)
- **Language**: JavaScript (ES6+, JSX)
- **Routing**: `react-router-dom` v6
- **HTTP Client**: `axios`
- **Styling**: CSS Modules (`*.module.css`), Sass (`sass`), Bootstrap 5 (`react-bootstrap`)
- **UI / Map**: `react-kakao-maps-sdk`, `swiper`, `gsap`, `react-calendar`, `react-time-picker`, `react-modal`

### 디렉토리 구조
- `public/`: 정적 HTML 및 공개 에셋 (`index.html`, 파비콘 등)
- `src/page/`: 라우트 단위 페이지 컴포넌트 (`MainPage.jsx`, `MemberLogin.jsx`, `ReserDoc.jsx`, `MyPage.jsx` 등)
- `src/component/`: 재사용 UI 컴포넌트 및 `*.module.css` (`Header.jsx`, `KakaoMap.jsx`, `modal/` 등)
- `src/img/`, `src/font/`: 이미지 및 폰트 에셋

### 주요 명령어
```bash
npm start          # 개발 서버 실행
npm run build      # 프로덕션 빌드 검증
npm test -- --watchAll=false  # 테스트 실행 (CI/비대화형)
```
> **금지**: `npm run eject`는 절대 실행하지 않습니다.

---

## 2. 코드 컨벤션 (Coding Conventions)

### 2.1 컴포넌트 & React 패턴
- **함수형 컴포넌트 + Hooks**만 사용합니다.
- **중첩 컴포넌트 정의 금지**: 컴포넌트 렌더링 함수 내부에 다른 컴포넌트(예: `HospitalModal`을 `KakaoMap` 내부에 선언)를 정의하지 마세요. 리렌더링 시 언마운트/재마운트 및 상태 유실이 발생합니다.
- **단일 책임 원칙**: 페이지는 레이아웃과 데이터 흐름 조합에 집중하고, UI·비즈니스 로직은 `src/component/` 또는 커스텀 훅(`src/hooks/`)으로 분리합니다.
- **중복 로직 제거(DRY)**: 병원 카테고리 조회처럼 URL/파라미터만 다른 함수는 하나의 파라미터화된 함수(`fetchHospitalsByCategory(category)`)로 통합합니다.
- **안정적인 `key` 사용**: 리스트 렌더링 시 배열 `index` 대신 고유 ID(예: 병원 ID, 의사 ID)를 `key`로 사용합니다.
- **React Router 네비게이션**: SPA 내 이동은 `window.location.replace()` 대신 `useNavigate()` 또는 `<Link>`를 사용합니다.

### 2.2 네이밍 & 파일 규칙
- **컴포넌트 및 JSX 파일**: `PascalCase` (예: `DoctorModal.jsx`, `ReserDoc.jsx`). 기존 파일명 대소문자 불일치(`Reserdoc.jsx` vs `ReserDoc.jsx`)를 새로 만들지 말고, 신규 파일은 일관된 `PascalCase`를 유지합니다.
- **변수, 함수, 커스텀 훅**: `camelCase` (`useAuth`, `handleSubmit`, `fetchHospitalInfo`).
- **상수**: `UPPER_SNAKE_CASE` (`API_BASE_URL`, `DEFAULT_MAP_CENTER`).
- **스타일 파일**: 컴포넌트와 동일한 이름의 `ComponentName.module.css` 사용.
- **문자열 조합 주의**: CSS Module 다중 클래스는 반드시 백틱 템플릿 리터럴 `` `${styles.btn} ${styles.btn01}` ``을 사용합니다 (`'&{styles.btn}'` 같은 오타 주의).

### 2.3 API 통신 & 에러 처리
- **중앙화된 Axios 인스턴스**: 컴포넌트마다 `https://tukdoctor.shop/...`를 하드코딩하지 말고 `src/api/` 모듈에 공통 Axios 인스턴스(`baseURL: process.env.REACT_APP_API_BASE_URL`)를 두고 호출합니다.
- **안전한 데이터 접근**: API 응답은 항상 스키마/길이 검증 및 옵셔널 체이닝(`hospitalInfo?.[0]?.BIZPLC_NM`)으로 방어 코딩합니다.
- **상태 처리 완결성**: 모든 비동기 요청에 `loading`, `error`, 빈 데이터 상태를 처리하고, `useEffect` 내 비동기 요청은 `AbortController` 또는 cleanup 플래그로 언마운트 후 상태 업데이트를 방지합니다.
- **정리된 코드**: 디버깅용 `console.log()`와 불필요한 주석 처리 코드는 커밋 전에 제거합니다.

---

## 3. 보안 및 안전 코딩 규칙 (Security & Safety Rules)

HeyDoctor는 병원 예약 및 환자 정보(전화번호, 주민등록번호 등 민감한 개인정보/PII)를 다루는 헬스케어 서비스입니다. 아래 보안 규칙은 **예외 없이 필수**입니다.

### 3.1 시크릿 및 환경변수 관리
- **하드코딩 금지**: API 키(예: `public/index.html`의 Kakao Map `appkey`), 토큰, 내부 엔드포인트 비밀번호를 소스코드에 직접 작성하지 않습니다.
- **클라이언트 환경변수 주의**: `REACT_APP_*` 변수는 브라우저 번들에 그대로 포함됩니다. **비밀 키(Secret Key), DB 비밀번호, 서버 전용 API 키는 절대 프론트엔드 코드나 `.env`에 두지 마세요.**
- `.env.local`, `.env.production.local` 등 실제 키가 담긴 파일은 절대 커밋하지 않습니다.

### 3.2 민감정보(PII) 및 인증 보호
- **민감 입력 필드 마스킹**: 주민등록번호(`rrNum`)나 비밀번호 입력은 평문(`type="tel"`, `type="text"`)으로 노출하지 말고 `type="password"` 또는 마스킹 처리 + `autoComplete="off"`를 적용합니다.
- **로그 유출 금지**: `userName`, `phoneNum`, `rrNum`, `token`, 응답 객체 전체를 `console.log`로 출력하지 않습니다.
- **토큰 저장 보안**: `localStorage`에 인증 토큰이나 PII를 저장하지 않는 것을 원칙으로 합니다(XSS 시 탈취 위험). 백엔드와 연동 시 `HttpOnly`, `Secure`, `SameSite` 쿠키 기반 인증을 우선 사용합니다.
- **폼 제출 안전성**: 로그인/회원가입은 반드시 `<form onSubmit={...}>`을 통해 `POST` 요청으로 전송하며, 버튼 중복 클릭(double submit)을 방지합니다.

### 3.3 XSS 및 인젝션 방지
- `dangerouslySetInnerHTML`, `innerHTML`, `document.write()`, `eval()`, `new Function()` 사용을 금지합니다.
- 외부 링크나 동적 URL(`href`, `src`)은 `https:`/`http:` 프로토콜을 검증하여 `javascript:` URI 인젝션을 차단합니다.
- **URL 쿼리 파라미터 인젝션 방지**: 문자열 보간(`` `?enterpriseName=${selectedName}` ``) 대신 항상 `axios.get(url, { params: { enterpriseName: selectedName } })`를 사용하여 안전하게 인코딩합니다.
- **외부 스크립트 보안**: `public/index.html`에서 프로토콜 상대 URL(`//dapi.kakao.com/...`) 대신 명시적 `https://`를 사용하고, 가능한 경우 SRI(`integrity`, `crossOrigin="anonymous"`)를 적용합니다.

### 3.4 의존성 및 변경 안전성
- 외부 패키지 추가 전 필요성과 보안 상태(`npm audit`)를 확인하고 `package-lock.json` 일관성을 유지합니다.
- 요청 범위를 벗어난 대규모 리팩터링이나 라우트/API 계약의 무단 변경을 금지합니다.

---

## 4. 작업 전후 체크리스트

1. 변경 파일에서 하드코딩된 URL/키, `console.log`, PII 노출 여부를 확인했는가?
2. `npm run build`가 경고/오류 없이 성공하는가?
3. 관련 테스트(`npm test -- --watchAll=false`)가 통과하는가?
4. 변경 사항이 기존 API 요청/응답 계약 및 라우트와 호환되는가?
