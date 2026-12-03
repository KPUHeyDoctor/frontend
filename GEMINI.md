# GEMINI.md — HeyDoctor Frontend

이 프로젝트의 핵심 개발 컨벤션 및 보안 규칙은 `AGENTS.md`에 정의되어 있습니다. 작업 전 반드시 `AGENTS.md` 및 `.gemini/rules/`의 규칙을 준수하세요.

@AGENTS.md

## Gemini / Antigravity 추가 지침
- `.gemini/rules/code-conventions.md`와 `.gemini/rules/security.md`의 세부 기준을 함께 준수합니다.
- 보안 취약점(하드코딩된 API 키, 평문 PII 입력/로그, `localStorage` 토큰 저장, 안전하지 않은 URL 문자열 결합)을 발견하면 수정 전후 영향을 명확히 설명하고 안전하게 개선합니다.
- 변경 완료 전 `npm run build` 또는 테스트로 정적/빌드 오류 여부를 검증합니다.
