# AI development log

## Claude (used outside Code0)
Claude planned the architecture and wrote most of the initial backend, frontend and tests. It also helped with debugging, deployment guidance and this documentation.

## Code0 activity 1: Profile page and account APIs
- **Task:** let users update their name and password.
- **Request:** add authenticated PATCH endpoints for name and password, a Profile page with a sidebar link, and focused API tests. The exact prompt text was not saved.
- **Code0 suggestions:** reuse the existing Zod validation and response format, use separate name and password forms, refresh the sidebar name after saving, and ask only for the current and new passwords.
- **Outcome:** added in commit `241aa4d`, with two API tests.
- **Verification:** the server test suite, including both profile tests, passed (15 of 15 on commit `1b24032`, run by Claude).
- **Observation:** a wrong current password returns 401, where 400 would be more suitable.

## Code0 activity 2: Authentication security review
- **Task:** read-only review of authentication in `server/src`.
- **Prompt:** “Review the authentication flow in server/src for security weaknesses. List each with its file and impact. Don’t edit yet.”
- **Findings:**
  1. High: no login rate limiting.
  2. Medium: copied tokens stay valid after logout or a password change.
  3. Medium: bcrypt ignores password bytes beyond 72.
  4. Low: registration reveals whether an email exists.
- **Verification:** Claude compared all four findings with the code and they matched.
- **Tool issue:** Code0 blocked Git commands until a plan was approved.
- **Outcome:** finding 3 was chosen for a fix. Findings 1, 2 and 4 are listed as known limitations.

## Code0 activity 3: Password byte-length limit
- **Task:** reject new passwords longer than 72 UTF-8 bytes.
- **Prompt:** “Fix the bcrypt 72-byte issue: in server/src/validators/auth.js, reject registration passwords and new passwords longer than 72 UTF-8 bytes. Don’t change login or current-password validation, so existing users aren’t locked out. Add one test and change nothing unrelated.”
- **Why:** a multibyte password can be under 72 characters but over 72 bytes, so part of it would be ignored.
- **Outcome:** applied with Code0.
