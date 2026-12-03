# Frontend Security Rules

- **시크릿/키 하드코딩 금지**: Kakao Maps `appkey`, API 토큰 등을 코드/`public/index.html`에 직접 작성하지 않습니다. 단, `REACT_APP_*` 값은 클라이언트 번들에 노출되므로 서버 비밀 키는 프론트엔드에 절대 넣지 않습니다.
- **PII(주민등록번호·전화번호) 보호**:
  - 주민등록번호/비밀번호 입력 필드는 `type="password"` 또는 마스킹 처리와 `autoComplete="off"`를 적용합니다.
  - PII 및 토큰을 `console.log`로 출력하거나 `localStorage`/`sessionStorage`에 저장하지 않습니다.
- **XSS 차단**: `dangerouslySetInnerHTML`, `innerHTML`, `eval()`, `new Function()` 사용을 금지하고 동적 URL은 `https:`/`http:` 프로토콜만 허용합니다.
- **안전한 요청 구성**: 쿼리 문자열 보간 대신 Axios `params`를 사용하고, 인증·회원가입 폼은 `POST`로 전송하며 중복 제출을 방지합니다.
- **외부 스크립트**: `https://` 명시적 스킴과 가능한 경우 SRI(`integrity`, `crossOrigin`)를 적용합니다.
- **의존성 보안**: 패키지 변경 시 `npm audit` 및 `package-lock.json` 무결성을 확인합니다.
