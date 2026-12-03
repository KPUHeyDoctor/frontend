# Codex Operational Checklist — HeyDoctor Frontend

상세 개발·보안 규칙은 루트의 `AGENTS.md`를 따릅니다.

- **일관성**: React 18 함수형 컴포넌트, `PascalCase` 파일/컴포넌트명, `camelCase` 함수/훅, CSS Modules, 공통 Axios 클라이언트 사용.
- **보안**: API 키/비밀값 하드코딩 금지, PII(주민등록번호·전화번호) 로그/평문 노출 및 `localStorage` 저장 금지, XSS(`dangerouslySetInnerHTML`, `eval`) 차단, Axios `params` 기반 쿼리 전달.
- **검증**: 수정 후 `npm run build` 및 `npm test -- --watchAll=false`로 오류와 회귀 여부를 확인합니다.
