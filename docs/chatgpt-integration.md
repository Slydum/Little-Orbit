# ChatGPT plan integration (pending approval)

Little Orbit is a free personal office PWA hosted at https://slydum.github.io/Little-Orbit/. Its current Cloudflare inference endpoint remains disabled pending explicit owner configuration. Do not enable it as part of this migration.

## Approval gate

The remotely hosted app must follow OpenAI's interest/approval process for ChatGPT plan usage. Do not reuse Codex CLI tokens, imitate a local callback in a hosted app, or assume identity-only OAuth grants inference access.

- Interest form: https://openai.com/form/sign-in-with-chatgpt-interest/
- Integration overview: https://developers.openai.com/siwc/quickstart
- Hosted app guidance: https://developers.openai.com/siwc/token-sharing-open-source
- Website sign-in: https://developers.openai.com/siwc/website

Status: application not submitted; no approved client ID or plan-usage grant available.

## Implementation after approval

1. Confirm the approved hosted-client contract, allowed scopes, callback URLs, supported models and inference endpoints with OpenAI. Identity access is not plan usage.
2. Add a dedicated backend authorization flow with PKCE, state, nonce and verified ID tokens, following the approved client configuration. Store access/refresh tokens only in protected backend storage; issue an application session. Never place OpenAI tokens or client secrets in GitHub, browser storage, URLs, or logs.
3. Implement sign-in, sign-out, revocation, session expiry, and explicit handling of missing or declined plan-usage permissions.
4. Reuse the existing employee chat panel and separate histories. Route eligible inference through the approved API; show thinking only during actual requests. Do not silently fall back to paid API or credits.
5. Link ChatGPT usage management, handle limits gracefully, and test consent, login, logout, declined scopes, expired tokens and live inference on iPhone before release.
6. Preserve all local office graphics, character appearances, messages, notes and tasks. Tool execution and autonomous work require separate authorization and implementation.

No credentials or licensed art are included in this document. This is an integration design, not a working OpenAI connection.
