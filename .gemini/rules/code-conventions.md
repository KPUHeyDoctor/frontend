# Frontend Code Conventions

- **React 18 함수형 컴포넌트 + Hooks**만 사용하며, 컴포넌트 내부에 다른 컴포넌트를 중첩 선언하지 않습니다.
- **파일/심볼 네이밍**: 컴포넌트·페이지 파일은 `PascalCase` (`MyPage.jsx`), 함수·변수·훅은 `camelCase` (`useHospital`, `handleLogin`), 상수는 `UPPER_SNAKE_CASE`.
- **스타일링**: CSS Modules(`*.module.css`)를 기본으로 사용하며 다중 클래스 결합 시 백틱 템플릿 리터럴(`` `${styles.a} ${styles.b}` ``)을 사용합니다.
- **API 호출**: 하드코딩된 도메인 URL 대신 `process.env.REACT_APP_API_BASE_URL` 기반의 공통 Axios 클라이언트를 사용하고, 쿼리 파라미터는 반드시 `params` 객체로 전달합니다.
- **방어적 렌더링**: API 응답 배열/객체 접근 시 옵셔널 체이닝(`data?.[0]`)과 로딩/에러/빈 상태 UI를 제공합니다.
- **라우팅**: SPA 이동은 `useNavigate()` / `<Link>`를 사용하며, 리스트 `key`는 배열 인덱스 대신 고유 식별자를 사용합니다.
- **클린 코드**: 불필요한 `console.log`, 미사용 import, 주석 처리된 데드 코드는 남기지 않습니다.
