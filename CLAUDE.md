# CLAUDE.md — HeyDoctor Frontend

이 프로젝트의 전체 개발·보안 규칙은 `@AGENTS.md`를 단일 진실 공급원(SSoT)으로 따릅니다.

@AGENTS.md

## Claude Code 추가 규칙
- 세부 규칙은 `.claude/rules/code-conventions.md`와 `.claude/rules/security.md`에 분리되어 있으며, 수정 시 `AGENTS.md`와 일관성을 유지합니다.
- `.env*` 및 인증서/키 파일 읽기, 파괴적 쉘 명령(`rm -rf`, `git push --force`, `npm run eject`)은 `.claude/settings.json` 정책에 따라 차단됩니다.
- 코드 수정 후에는 가능하면 `npm run build` 또는 관련 테스트를 실행해 회귀가 없음을 검증한 뒤 결과를 보고합니다.
