# Project rules

## Secure coding (always on)

Every time you write or change code in this project:

1. Before writing, load the matching security skill:
   - Web pages, APIs, auth, forms, uploads, databases: `web-security` and `owasp-security`.
   - Any language: `code-security`.
   - Code that calls an LLM or builds an agent: `llm-security`.
   - GitHub Actions workflows: `gha-security-review`.
   - New or updated dependencies: `supply-chain-risk-auditor`.
2. Never hardcode secrets; read them from environment variables. Validate and encode all input and output, use parameterized queries, and set secure defaults (HTTPS, secure cookies, CSP, least privilege).
3. Before finishing a change, review it with `differential-review` or `sentry-security-review`, and run `semgrep` when it is installed. Check reported findings with `fp-check`, and once a real bug is found, look for its siblings with `variant-analysis`.
4. Tell the user about any security risk you found, fixed or left open.
